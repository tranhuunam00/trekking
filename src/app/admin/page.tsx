import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { adminReady, isAdmin } from "@/lib/auth";
import { viDate } from "@/lib/dates";
import { countByStatus, listRegistrations, STATUSES } from "@/lib/db";
import { vnd } from "@/lib/tours";
import { logout, updateRegistration } from "./actions";
import { LoginForm, SaveButton } from "./Forms";

export const metadata: Metadata = { title: "Quản lý đăng ký", robots: { index: false } };

const when = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

export default async function Admin({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  if (!(await isAdmin()))
    return (
      <section className="mx-auto w-full max-w-md px-4 py-20">
        <Link href="/"><Logo /></Link>
        <h1 className="display mt-10 text-3xl">Quản lý đăng ký</h1>
        {adminReady() ? (
          <LoginForm />
        ) : (
          <p className="mt-4">
            Trang này đang khoá vì chưa có mật khẩu. Điền <code>ADMIN_PASSWORD</code> (từ 8 ký tự) và <code>SESSION_SECRET</code> (từ 32 ký tự) trong file <code>.env.local</code> rồi chạy lại website.
          </p>
        )}
      </section>
    );

  const { status = "", q = "" } = await searchParams;
  const [rows, counts] = await Promise.all([listRegistrations(status, q.trim()), countByStatus()]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabs: [string, string, number][] = [["", "Tất cả", total], ...Object.entries(STATUSES).map(([k, v]): [string, string, number] => [k, v, counts[k] ?? 0])];
  const query = (s: string) => new URLSearchParams({ ...(s && { status: s }), ...(q && { q }) }).toString();

  return (
    <div className="wrap py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/"><Logo /></Link>
        <div className="flex gap-2">
          <a href={`/admin/export?${query(status)}`} className="btn btn-line min-h-11 px-4">Tải CSV</a>
          <form action={logout}><button className="btn btn-line min-h-11 px-4">Đăng xuất</button></form>
        </div>
      </div>
      <h1 className="display mt-8 text-3xl">Đăng ký tour</h1>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Lọc theo trạng thái" className="flex flex-wrap gap-2">
          {tabs.map(([k, label, n]) => (
            <Link key={k} href={`/admin?${query(k)}`} aria-current={status === k ? "page" : undefined}
              className="chip inline-flex items-center gap-2 aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white">
              {label} <span className="tabular-nums opacity-75">{n}</span>
            </Link>
          ))}
        </nav>
        <form className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input type="search" name="q" defaultValue={q} aria-label="Tìm theo tên, số điện thoại, tour" placeholder="Tên, số điện thoại, tour" className="field" />
          <button className="btn btn-line">Tìm</button>
        </form>
      </div>
      {rows.length ? (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="grid gap-5 rounded-2xl bg-white p-5 lg:grid-cols-[1.1fr_1.2fr_1.6fr]">
              <div>
                <p className="text-lg font-bold">{r.name}</p>
                <a href={`tel:${r.phone}`} className="font-semibold underline underline-offset-4">{r.phone}</a>
                <p className="mt-1 text-sm text-muted">Gửi lúc {when.format(new Date(r.created_at))}</p>
              </div>
              <div>
                <p className="font-semibold">{r.tour_name}</p>
                <p>{viDate(r.start_date)}, {r.guests} khách, {vnd(r.guests * r.unit_price)}</p>
                {r.note && <p className="mt-1 whitespace-pre-line break-words text-muted">“{r.note}”</p>}
              </div>
              <form action={updateRegistration} key={r.status + r.admin_note} className="flex flex-wrap items-start gap-2 sm:flex-nowrap">
                <input type="hidden" name="id" value={r.id} />
                <select name="status" defaultValue={r.status} aria-label={`Trạng thái của ${r.name}`} className="field sm:w-36">
                  {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <input name="admin_note" defaultValue={r.admin_note} maxLength={1000} aria-label={`Ghi chú nội bộ cho ${r.name}`} placeholder="Ghi chú nội bộ" className="field" />
                <SaveButton />
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-2xl border border-line p-8 text-muted">
          {total ? "Không có đăng ký nào khớp bộ lọc này." : "Chưa có đăng ký nào. Khi khách gửi form, thông tin sẽ hiện ở đây."}
        </p>
      )}
    </div>
  );
}
