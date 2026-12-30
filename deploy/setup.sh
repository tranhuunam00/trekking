#!/usr/bin/env bash
# Cài đặt máy chủ Ubuntu cho Trekk Shot: app, nginx và SSL. Chạy bằng sudo, chạy lại được.
# Chỉ thêm file riêng của Trekk Shot, không sửa website khác trên cùng máy.
#   sudo bash setup.sh                 cài đặt hoặc cập nhật cấu hình
#   sudo bash setup.sh --new-key       tạo khoá deploy mới, khoá cũ hết hiệu lực
set -euo pipefail

DOMAIN=trekk.shotlang.io.vn
SERVER_IP=222.255.214.218
APP=/opt/trekk-shot
DATA=/var/lib/trekk-shot
CONF=/etc/trekk-shot
SITE=/etc/nginx/sites-available/trekk-shot
LINK=/etc/nginx/sites-enabled/trekk-shot
WEBROOT=/var/www/trekk-shot-acme
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

say() { printf '\n== %s\n' "$*"; }
die() { printf 'LỖI: %s\n' "$*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || die "Hãy chạy bằng sudo."
[[ $(uname -m) == x86_64 ]] || die "Bản build từ GitHub chỉ chạy trên máy x86_64."
[[ -f $HERE/receive.sh ]] || die "Thiếu receive.sh, hãy chép cả thư mục deploy lên máy chủ."

say "Gói cần thiết"
need=()
for p in nginx:nginx curl:curl certbot:certbot sudo:sudo xz:xz-utils openssl:openssl; do
  command -v "${p%%:*}" >/dev/null || need+=("${p##*:}")
done
if ((${#need[@]})); then apt-get update -q && DEBIAN_FRONTEND=noninteractive apt-get install -y -q "${need[@]}"; fi

# Tên miền đã nằm trong một file nginx khác thì dừng, tránh hai cấu hình giành nhau
if other=$(grep -RlE "server_name[^;]*[[:space:]]${DOMAIN//./\\.}([[:space:];]|$)" /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null | grep -vxF "$LINK"); then
  die "$DOMAIN đã có trong: $other. Xoá cấu hình đó rồi chạy lại."
fi
nginx -t 2>/dev/null || die "nginx đang có lỗi cấu hình từ trước, xem bằng: sudo nginx -t"

say "Người dùng và thư mục"
id trekkshot &>/dev/null || useradd --system --create-home --home-dir "$APP" --shell /bin/bash trekkshot
chown root:trekkshot "$APP" && chmod 750 "$APP"
install -d -o trekkshot -g trekkshot -m 750 "$APP/releases" "$DATA"
install -d -o root -g trekkshot -m 750 "$CONF" "$APP/.ssh"
install -d -m 755 "$WEBROOT"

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

say "Cổng và mật khẩu"
if [[ ! -s $CONF/port ]]; then
  port=3100
  while ss -Hltn "sport = :$port" | grep -q .; do port=$((port + 1)); done
  echo "PORT=$port" > "$CONF/port"
fi
PORT=$(sed -n 's/^PORT=//p' "$CONF/port")
if [[ ! -s $CONF/env ]]; then
  (umask 077; cat > "$CONF/env" <<EOF
ADMIN_PASSWORD=$(openssl rand -hex 8)
SESSION_SECRET=$(openssl rand -hex 32)
DATABASE_URL=file:$DATA/trekkshot.db
EOF
  )
fi
chown root:root "$CONF/env" && chmod 600 "$CONF/env"
chown root:trekkshot "$CONF/port" && chmod 640 "$CONF/port"
echo "App chạy nội bộ ở cổng $PORT"

say "Dịch vụ hệ thống"
install -m 755 "$HERE/receive.sh" /usr/local/bin/trekk-shot-receive
cat > /etc/systemd/system/trekk-shot.service <<EOF
[Unit]
Description=Website Trekk Shot
After=network-online.target
Wants=network-online.target

[Service]
User=trekkshot
WorkingDirectory=$APP/releases/current
Environment=NODE_ENV=production HOSTNAME=127.0.0.1
EnvironmentFile=$CONF/port
EnvironmentFile=$CONF/env
ExecStart=$APP/node/bin/node server.js
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
ReadWritePaths=$APP/releases $DATA

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable -q trekk-shot
echo 'trekkshot ALL=(root) NOPASSWD: /usr/bin/systemctl restart trekk-shot' > /etc/sudoers.d/trekk-shot
chmod 440 /etc/sudoers.d/trekk-shot
visudo -cqf /etc/sudoers.d/trekk-shot || { rm /etc/sudoers.d/trekk-shot; die "File sudoers không hợp lệ."; }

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
# Tạo bởi deploy/setup.sh. Sửa ở đó, chạy lại setup sẽ ghi đè file này.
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
keys=$APP/.ssh/authorized_keys
if [[ ! -s $keys || ${1:-} == --new-key ]]; then
  t=$(mktemp -d)
  ssh-keygen -q -t ed25519 -N '' -C github-trekk-shot -f "$t/key"
  # "restrict" + "command": khoá này chỉ gọi được script nhận bản mới, không vào được shell
  printf 'restrict,command="/usr/local/bin/trekk-shot-receive" %s\n' "$(cat "$t/key.pub")" > "$keys"
  chown root:trekkshot "$keys" && chmod 640 "$keys"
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
  echo "Khoá chỉ hiện một lần này. Làm mất thì chạy lại: sudo bash setup.sh --new-key"
  rm -rf "$t"
else
  echo "Đã có khoá, giữ nguyên."
fi

say "Xong"
echo "Website: https://$DOMAIN (báo 502 cho tới lần deploy đầu tiên)"
echo "Xem mật khẩu trang /admin: sudo grep ADMIN_PASSWORD $CONF/env"
echo "Xem log: sudo journalctl -u trekk-shot -n 50"
