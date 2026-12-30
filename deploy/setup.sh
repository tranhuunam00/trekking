#!/usr/bin/env bash
# Cài đặt Trekk Shot gọn trong /root/trekking: app, .env, nginx và SSL.
# Chạy bằng root, chạy lại được. Tự dọn cấu hình cũ (/opt/trekk-shot, /etc/trekk-shot, ...).
#   bash setup.sh                 cài đặt hoặc cập nhật cấu hình (ví dụ sau khi đổi PORT trong .env)
#   bash setup.sh --new-key       tạo khoá deploy mới, khoá cũ hết hiệu lực
set -euo pipefail

DOMAIN=trekk.shotlang.io.vn
SERVER_IP=222.255.214.218
APP=/root/trekking
DATA=$APP/data
ENV_FILE=$APP/.env
SITE=/etc/nginx/sites-available/trekk-shot
LINK=/etc/nginx/sites-enabled/trekk-shot
WEBROOT=/var/www/trekk-shot-acme
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

say() { printf '\n== %s\n' "$*"; }
die() { printf 'LỖI: %s\n' "$*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || die "Hãy chạy bằng quyền root."
[[ $(uname -m) == x86_64 ]] || die "Bản build từ GitHub chỉ chạy trên máy x86_64."
[[ -f $HERE/receive.sh ]] || die "Thiếu receive.sh, hãy chép cả thư mục deploy lên máy chủ."

say "Dọn cấu hình cũ (nếu có)"
systemctl stop trekk-shot 2>/dev/null || true
rm -rf /opt/trekk-shot /etc/trekk-shot /var/lib/trekk-shot /usr/local/bin/trekk-shot-receive /etc/sudoers.d/trekk-shot
if id trekkshot &>/dev/null; then
  userdel trekkshot 2>/dev/null || true
fi

say "Gói cần thiết"
need=()
for p in nginx:nginx curl:curl certbot:certbot xz:xz-utils openssl:openssl; do
  command -v "${p%%:*}" >/dev/null || need+=("${p##*:}")
done
if ((${#need[@]})); then apt-get update -q && DEBIAN_FRONTEND=noninteractive apt-get install -y -q "${need[@]}"; fi

# Tên miền đã nằm trong một file nginx khác thì dừng, tránh hai cấu hình giành nhau
if other=$(grep -RlE "server_name[^;]*[[:space:]]${DOMAIN//./\\.}([[:space:];]|$)" /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null | grep -vxF "$LINK"); then
  die "$DOMAIN đã có trong: $other. Xoá cấu hình đó rồi chạy lại."
fi
nginx -t 2>/dev/null || die "nginx đang có lỗi cấu hình từ trước, xem bằng: nginx -t"

say "Thư mục $APP"
install -d -m 755 "$APP" "$APP/releases" "$DATA" "$WEBROOT"

say "Node.js 22 riêng cho Trekk Shot"
if [[ ! -x $APP/node/bin/node ]]; then
  base=https://nodejs.org/dist/latest-v22.x
  t=$(mktemp -d)
  curl -fsS "$base/SHASUMS256.txt" -o "$t/sums"
  file=$(grep -oE 'node-v22[0-9.]+-linux-x64\.tar\.xz$' "$t/sums")
  curl -fsS "$base/$file" -o "$t/$file"
  (cd "$t" && grep " $file\$" sums | sha256sum -c --quiet -) || die "File Node.js tải về không khớp mã kiểm tra."
  mkdir -p "$APP/node"
  tar -xJf "$t/$file" --strip-components=1 --no-same-owner -C "$APP/node"
  rm -rf "$t"
fi
"$APP/node/bin/node" --version

say "File cấu hình $ENV_FILE"
if [[ ! -s $ENV_FILE ]]; then
  port=3100
  while ss -Hltn "sport = :$port" | grep -q .; do port=$((port + 1)); done
  (umask 077; cat > "$ENV_FILE" <<EOF
PORT=$port
ADMIN_PASSWORD=$(openssl rand -hex 8)
SESSION_SECRET=$(openssl rand -hex 32)
DATABASE_URL=file:$DATA/trekkshot.db
EOF
  )
fi
chmod 600 "$ENV_FILE"
PORT=$(sed -n 's/^PORT=//p' "$ENV_FILE" | tr -d '\r' | tail -n 1)
[[ -n $PORT ]] || die "Thiếu dòng PORT=... trong $ENV_FILE"
echo "App chạy nội bộ ở cổng $PORT (cấu hình tại $ENV_FILE)"

say "Dịch vụ hệ thống"
install -m 755 "$HERE/receive.sh" "$APP/receive.sh"
cat > /etc/systemd/system/trekk-shot.service <<EOF
[Unit]
Description=Website Trekk Shot
After=network-online.target
Wants=network-online.target

[Service]
User=root
WorkingDirectory=$APP/releases/current
Environment=NODE_ENV=production HOSTNAME=127.0.0.1
EnvironmentFile=$ENV_FILE
ExecStart=$APP/node/bin/node server.js
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable -q trekk-shot

say "nginx"
proxy=$(cat <<EOF
    client_max_body_size 1m;

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        # Ghi đè, không nối thêm, để khách không giả được địa chỉ IP
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Host \$host;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 60s;
    }
EOF
)
acme=$(cat <<EOF
    location ^~ /.well-known/acme-challenge/ {
        root $WEBROOT;
        default_type text/plain;
    }
EOF
)
backup=$(mktemp)
had_site=; [[ -f $SITE ]] && { cp "$SITE" "$backup"; had_site=1; }
apply_site() {
  cat > "$SITE"
  ln -sfn "$SITE" "$LINK"
  if ! nginx -t; then
    if [[ $had_site ]]; then cp "$backup" "$SITE"; else rm -f "$LINK" "$SITE"; fi
    die "Cấu hình nginx mới bị lỗi, đã trả lại như cũ."
  fi
  systemctl reload-or-restart nginx
}
cert=/etc/letsencrypt/live/$DOMAIN
if [[ ! -f $cert/fullchain.pem ]]; then
  apply_site <<EOF
server {
    listen 80;
    server_name $DOMAIN;
$acme
$proxy
}
EOF
  say "Chứng chỉ SSL Let's Encrypt"
  getent ahostsv4 "$DOMAIN" | grep -q "^$SERVER_IP " || die "$DOMAIN chưa trỏ về $SERVER_IP. Đợi DNS cập nhật rồi chạy lại."
  mail=(--register-unsafely-without-email)
  [[ -n ${CERTBOT_EMAIL:-} ]] && mail=(--email "$CERTBOT_EMAIL" --no-eff-email)
  certbot certonly --webroot -w "$WEBROOT" -d "$DOMAIN" --non-interactive --agree-tos "${mail[@]}" \
    --deploy-hook "systemctl reload nginx" || die "Chưa lấy được SSL. Kiểm tra cổng 80 đã mở từ Internet rồi chạy lại."
fi
apply_site <<EOF
# Tạo bởi deploy/setup.sh. Sửa ở đó hoặc đổi PORT trong $ENV_FILE rồi chạy lại setup.
server {
    listen 80;
    server_name $DOMAIN;
$acme
    location / { return 301 https://$DOMAIN\$request_uri; }
}

server {
    listen 443 ssl;
    server_name $DOMAIN;

    ssl_certificate $cert/fullchain.pem;
    ssl_certificate_key $cert/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_session_timeout 1d;

    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;

$proxy
}
EOF
rm -f "$backup"

say "Khoá deploy cho GitHub"
sshport=$(sshd -T 2>/dev/null | awk '$1=="port"{print $2; exit}'); sshport=${sshport:-22}
install -d -m 700 /root/.ssh
keys=/root/.ssh/authorized_keys
touch "$keys" && chmod 600 "$keys"
if ! grep -q 'github-trekk-shot' "$keys" || [[ ${1:-} == --new-key ]]; then
  t=$(mktemp -d)
  ssh-keygen -q -t ed25519 -N '' -C github-trekk-shot -f "$t/key"
  grep -v 'github-trekk-shot' "$keys" > "$t/ak" || true
  # "restrict" + "command": khoá này chỉ gọi được script nhận bản mới, không vào được shell
  printf 'restrict,command="%s/receive.sh" %s\n' "$APP" "$(cat "$t/key.pub")" >> "$t/ak"
  mv "$t/ak" "$keys" && chmod 600 "$keys"
  host=$SERVER_IP; [[ $sshport == 22 ]] || host="[$SERVER_IP]:$sshport"
  echo
  echo "Vào GitHub repo > Settings > Secrets and variables > Actions, thêm 2 secret:"
  echo
  echo "--- DEPLOY_SSH_KEY (chép cả dòng BEGIN và END) ---"
  cat "$t/key"
  echo
  echo "--- DEPLOY_KNOWN_HOSTS ---"
  echo "$host $(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)"
  echo
  [[ $sshport == 22 ]] || echo "Và thêm 1 variable (không phải secret): DEPLOY_SSH_PORT = $sshport"
  echo "Khoá chỉ hiện một lần này. Làm mất thì chạy lại: bash setup.sh --new-key"
  rm -rf "$t"
else
  echo "Đã có khoá, giữ nguyên."
fi

# Khởi động lại app nếu đã có bản deploy sẵn
if [[ -d $APP/releases/current ]]; then
  systemctl restart trekk-shot
fi

say "Xong"
echo "Thư mục app: $APP"
echo "File .env:   $ENV_FILE"
echo "Website:     https://$DOMAIN (báo 502 cho tới lần deploy đầu tiên)"
echo "Xem .env:    cat $ENV_FILE"
echo "Xem log:     journalctl -u trekk-shot -n 50"
