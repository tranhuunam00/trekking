import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/auth";
import { listRegistrations, STATUSES } from "@/lib/db";

/** Bọc ô CSV, và chặn Excel hiểu nội dung khách nhập là công thức. */
const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replaceAll('"', '""')}"`;
};

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return new Response("Bạn cần đăng nhập.", { status: 401 });
  const p = req.nextUrl.searchParams;
  const rows = await listRegistrations(p.get("status") ?? "", p.get("q") ?? "");
  const head = ["Mã", "Gửi lúc (UTC)", "Tour", "Ngày đi", "Số khách", "Giá mỗi khách", "Họ tên", "Điện thoại", "Ghi chú khách", "Trạng thái", "Ghi chú nội bộ"];
  const body = rows.map((r) => [r.id, r.created_at, r.tour_name, r.start_date, r.guests, r.unit_price, r.name, r.phone, r.note, STATUSES[r.status], r.admin_note]);
  // BOM để Excel đọc đúng tiếng Việt
  return new Response("\uFEFF" + [head, ...body].map((r) => r.map(cell).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="dang-ky-trekk-shot.csv"', "Cache-Control": "no-store" },
  });
}
