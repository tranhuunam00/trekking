#!/usr/bin/env bash
# Chạy trên máy chủ mỗi lần GitHub đẩy bản mới. Khoá SSH của GitHub chỉ gọi được đúng file này.
# Nhận gói .tgz qua stdin, đổi sang bản mới, và tự quay lại bản cũ nếu bản mới không chạy.
set -euo pipefail

APP=/opt/trekk-shot
PORT=$(sed -n 's/^PORT=//p' /etc/trekk-shot/port)
sha=${SSH_ORIGINAL_COMMAND:-}
[[ $sha =~ ^[0-9a-f]{40}$ ]] || { echo "Mã phiên bản không hợp lệ." >&2; exit 1; }

exec 9>"$APP/releases/.lock"
flock -w 300 9 || { echo "Đang có lần deploy khác." >&2; exit 1; }

name="$(date -u +%Y%m%d%H%M%S)-${sha:0:12}"
new="$APP/releases/$name"
tmp="$APP/releases/.tmp-$name"
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp"
tar -xzf - --no-same-owner -C "$tmp"
[[ -f $tmp/server.js && -d $tmp/.next/static ]] || { echo "Gói deploy thiếu file." >&2; exit 1; }
mv "$tmp" "$new"

old=$(readlink "$APP/releases/current" || true)
switch() {
  ln -sfn "$1" "$APP/releases/.next-current"
  mv -Tf "$APP/releases/.next-current" "$APP/releases/current"
  sudo -n /usr/bin/systemctl restart trekk-shot
}
healthy() {
  for _ in $(seq 20); do
    curl -fsS -m 3 -o /dev/null "http://127.0.0.1:$PORT/dang-ky" 2>/dev/null && return 0
    sleep 1
  done
  return 1
}

if switch "$name" && healthy; then
  echo "Đã chạy bản $name"
else
  echo "Bản mới không khởi động được." >&2
  if [[ -n $old && -d $APP/releases/$old ]]; then
    if switch "$old" && healthy; then echo "Đã quay lại bản $old" >&2; else echo "Quay lại bản $old cũng lỗi, cần kiểm tra máy chủ." >&2; fi
    rm -rf "$new"
  fi
  exit 1
fi

# Giữ 5 bản gần nhất
find "$APP/releases" -mindepth 1 -maxdepth 1 -type d -name '2*' -printf '%f\n' | sort -r | tail -n +6 |
  while read -r r; do [[ $r == "$name" ]] || rm -rf "${APP:?}/releases/$r"; done
