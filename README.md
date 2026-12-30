# Trekk Shot

Website tour trekking, viết bằng Next.js. Backend nằm chung trong dự án: khách gửi form, dữ liệu vào database, bạn xem ở `/admin`.

## Chạy trên máy

Cần Node.js 20.9 trở lên.

```
npm install
npm run dev
```

Mở http://localhost:3000. Trang quản lý ở http://localhost:3000/admin, mật khẩu là `ADMIN_PASSWORD` trong `.env.local`. Nếu chưa có file này, sao chép `.env.example`.

## Sửa nội dung

| Muốn sửa | File |
| --- | --- |
| Số điện thoại, Zalo, địa chỉ, mạng xã hội | `src/lib/site.ts` |
| Danh sách tour, giá, độ khó, mô tả | `src/lib/tours.ts` |
| Lịch trình, giá gồm gì, đồ cần mang | `src/lib/itinerary.ts` |
| Ảnh tour | `public/tours/<slug>.webp`, thay bằng ảnh thật cùng tên |
| Ảnh lớn trang chủ | `public/hero.webp` |

## Tự động deploy lên trekk.shotlang.io.vn

Mỗi lần push lên nhánh `main`, GitHub Actions build rồi đưa bản mới lên máy chủ 222.255.214.218. Bản mới không khởi động được thì máy chủ tự quay lại bản cũ.

Cài đặt một lần, từ thư mục dự án trên máy bạn (thay `root` bằng tài khoản có quyền sudo):

```
scp -r deploy root@222.255.214.218:/tmp/trekk-deploy
ssh -t root@222.255.214.218 "sudo bash /tmp/trekk-deploy/setup.sh"
```

Script cài app, nginx và SSL (đồng ý điều khoản của Let's Encrypt thay bạn), rồi in ra hai giá trị. Thêm chúng vào repo ở Settings > Secrets and variables > Actions: `DEPLOY_SSH_KEY` và `DEPLOY_KNOWN_HOSTS`. Sau đó push code, hoặc vào tab Actions chọn Deploy > Run workflow.

Trên máy chủ (toàn bộ nằm trong `/root/trekking`):

| Việc | Lệnh |
| --- | --- |
| Xem/sửa cổng và mật khẩu `/admin` | `nano /root/trekking/.env` |
| Xem log | `journalctl -u trekk-shot -n 50` |
| Tạo khoá deploy mới | `bash /tmp/trekk-deploy/setup.sh --new-key` |
| Dữ liệu đăng ký cần sao lưu | thư mục `/root/trekking/data` |

Sửa `deploy/setup.sh` hoặc `deploy/receive.sh` thì phải chép lên và chạy lại setup, vì GitHub Actions chỉ đưa phần website lên.

Dự báo thời tiết lấy từ Open-Meteo. Gói miễn phí của họ dành cho mục đích phi thương mại, nên hãy xem lại điều khoản trước khi chạy chính thức.
