"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkCredentials, endSession, isAdmin, startSession } from "@/lib/auth";
import { getDb, STATUSES } from "@/lib/db";

// Chặn dò mật khẩu: 5 lần sai trong 10 phút. Đếm trong bộ nhớ của từng tiến trình.
const fails = new Map<string, { n: number; until: number }>();

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  if (fails.size > 5000) fails.clear();
  let f = fails.get(ip);
  if (f && f.until < now) f = undefined;
  if (f && f.n >= 5) return "Nhập sai quá nhiều lần. Thử lại sau 10 phút.";
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");
  if (!checkCredentials(username, password)) {
    fails.set(ip, { n: (f?.n ?? 0) + 1, until: now + 600_000 });
    return "Tài khoản hoặc mật khẩu chưa đúng.";
  }
  fails.delete(ip);
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function updateRegistration(form: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(form.get("id"));
  const status = String(form.get("status"));
  const note = String(form.get("admin_note") ?? "").trim().slice(0, 1000);
  if (!Number.isInteger(id) || !Object.hasOwn(STATUSES, status)) return;
  const db = await getDb();
  await db.execute({ sql: "UPDATE registrations SET status = ?, admin_note = ? WHERE id = ?", args: [status, note, id] });
  revalidatePath("/admin");
}
