"use server";
import { getDb } from "@/lib/db";
import { addDays, isRealDate, todayVN } from "@/lib/dates";
import { getTour } from "@/lib/tours";

export type BookingState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<"tour" | "date" | "guests" | "name" | "phone" | "note", string>>;
  values?: Record<string, string>;
};

const MAX_PER_HOUR = 5;

export async function register(_: BookingState, form: FormData): Promise<BookingState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values = Object.fromEntries(["tour", "date", "guests", "name", "phone", "note"].map((k) => [k, get(k)]));

  // Ô ẩn: người thật không thấy, bot thường điền.
  if (get("website")) return { ok: true };

  const errors: NonNullable<BookingState["errors"]> = {};
  const tour = getTour(values.tour);
  const today = todayVN();
  const guests = Number(values.guests);
  let phone = values.phone.replace(/[\s.\-()]/g, "");
  if (phone.startsWith("+84")) phone = "0" + phone.slice(3);

  if (!tour) errors.tour = "Chọn tour bạn muốn đi.";
  if (!isRealDate(values.date)) errors.date = "Chọn ngày muốn đi.";
  else if (values.date <= today) errors.date = "Chọn từ ngày mai trở đi.";
  else if (values.date > addDays(today, 365)) errors.date = "Chọn ngày trong vòng một năm tới.";
  if (!Number.isInteger(guests) || guests < 1 || guests > 40) errors.guests = "Số khách từ 1 đến 40.";
  if (values.name.length < 2 || values.name.length > 80) errors.name = "Nhập họ tên của bạn.";
  if (!/^0[235789]\d{8,9}$/.test(phone)) errors.phone = "Số điện thoại chưa đúng, ví dụ 0912 345 678.";
  if (values.note.length > 1000) errors.note = "Ghi chú tối đa 1.000 ký tự.";
  if (!tour || Object.keys(errors).length) return { errors, values };

  try {
    const db = await getDb();
    const recent = await db.execute({
      sql: "SELECT COUNT(*) AS n FROM registrations WHERE phone = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 hour')",
      args: [phone],
    });
    if (Number(recent.rows[0].n) >= MAX_PER_HOUR)
      return { message: "Số này vừa gửi nhiều yêu cầu. Bạn thử lại sau một giờ nhé.", values };

    await db.execute({
      sql: `INSERT INTO registrations (tour_slug, tour_name, start_date, guests, unit_price, name, phone, note)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [tour.slug, tour.name, values.date, guests, tour.price, values.name, phone, values.note],
    });
    return { ok: true, values: { ...values, phone } };
  } catch (e) {
    console.error("Không lưu được đăng ký:", e);
    return { message: "Chưa lưu được đăng ký do lỗi hệ thống. Thông tin bạn nhập vẫn còn, hãy bấm gửi lại.", values };
  }
}
