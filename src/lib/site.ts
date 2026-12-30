/**
 * Thông tin thương hiệu. Mục nào để trống thì website tự ẩn mục đó.
 * Điền thông tin thật của Trekk Shot ở đây trước khi mở cho khách.
 */
export const site = {
  name: "Trekk Shot",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  description:
    "Tour trekking Tây Bắc và các cung gần Hà Nội. Chọn đỉnh theo số ngày và sức của bạn, xem thời tiết trên núi, đăng ký giữ chỗ.",
  phone: "", // ví dụ "0912345678"
  zalo: "", // số Zalo, ví dụ "0912345678"
  email: "",
  address: "",
  facebook: "", // link đầy đủ
  tiktok: "", // link đầy đủ
  company: "", // tên pháp nhân ở chân trang
};
