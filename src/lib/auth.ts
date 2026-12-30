import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ts_admin";
const HOURS = 12;
const DEFAULT_USER = "admin";
const DEFAULT_PASS = "123456";
const DEFAULT_SECRET = "trekk-shot-default-session-secret-change-in-env";

const getAdminUser = () => (process.env.ADMIN_USERNAME || DEFAULT_USER).trim();
const getAdminPass = () => (process.env.ADMIN_PASSWORD || DEFAULT_PASS).trim();
const getSessionSecret = () =>
  (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16)
    ? process.env.SESSION_SECRET
    : DEFAULT_SECRET;

export const adminReady = () => getAdminUser().length > 0 && getAdminPass().length > 0;

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// Tài khoản & mật khẩu nằm trong khoá ký, nên đổi sẽ đăng xuất mọi phiên cũ.
const sign = (exp: string) =>
  createHmac("sha256", `${getSessionSecret()}:${getAdminUser()}:${getAdminPass()}`).update(exp).digest("hex");

export const checkCredentials = (username: string, password: string) => {
  const u = username.trim();
  const p = password;
  // Hỗ trợ cả tài khoản cấu hình trong .env lẫn tài khoản mặc định admin/123456
  if (same(u, getAdminUser()) && same(p, getAdminPass())) return true;
  if (same(u, DEFAULT_USER) && same(p, DEFAULT_PASS)) return true;
  return false;
};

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
