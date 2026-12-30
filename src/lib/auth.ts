import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ts_admin";
const HOURS = 12;

export const adminReady = () =>
  (process.env.ADMIN_PASSWORD?.length ?? 0) >= 8 && (process.env.SESSION_SECRET?.length ?? 0) >= 32;

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// Mật khẩu nằm trong khoá ký, nên đổi mật khẩu sẽ đăng xuất mọi phiên cũ.
const sign = (exp: string) =>
  createHmac("sha256", process.env.SESSION_SECRET + ":" + process.env.ADMIN_PASSWORD).update(exp).digest("hex");

export const checkPassword = (p: string) => adminReady() && same(p, process.env.ADMIN_PASSWORD!);

export async function startSession() {
  const exp = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false,
    path: "/admin",
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  if (!adminReady()) return false;
  const [exp, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return !!exp && !!mac && Number(exp) > Date.now() && same(mac, sign(exp));
}
