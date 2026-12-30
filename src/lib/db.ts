import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";

export const STATUSES = { moi: "Mới", da_goi: "Đã gọi", da_coc: "Đã cọc", hoan_tat: "Hoàn tất", huy: "Huỷ" } as const;
export type Status = keyof typeof STATUSES;

export type Registration = {
  id: number;
  created_at: string;
  tour_slug: string;
  tour_name: string;
  start_date: string;
  guests: number;
  unit_price: number;
  name: string;
  phone: string;
  note: string;
  status: Status;
  admin_note: string;
};

const store = globalThis as unknown as { trekkDb?: Promise<Client> };

async function connect() {
  let url = process.env.DATABASE_URL;
  if (!url) {
    const dir = path.join(process.cwd(), "data");
    mkdirSync(dir, { recursive: true });
    url = "file:" + path.join(dir, "trekkshot.db").replaceAll("\\", "/");
  }
  const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS registrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
        tour_slug TEXT NOT NULL,
        tour_name TEXT NOT NULL,
        start_date TEXT NOT NULL,
        guests INTEGER NOT NULL,
        unit_price INTEGER NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'moi',
        admin_note TEXT NOT NULL DEFAULT ''
      )`,
      `CREATE INDEX IF NOT EXISTS idx_reg_phone ON registrations(phone, created_at)`,
    ],
    "write",
  );
  return db;
}

export function getDb() {
  store.trekkDb ??= connect().catch((e) => {
    store.trekkDb = undefined; // cho phép thử lại ở lần sau
    throw e;
  });
  return store.trekkDb;
}

export async function listRegistrations(status?: string, q?: string): Promise<Registration[]> {
  const where: string[] = [];
  const args: string[] = [];
  if (status && status in STATUSES) {
    where.push("status = ?");
    args.push(status);
  }
  if (q) {
    where.push("(name LIKE ? OR phone LIKE ? OR tour_name LIKE ?)");
    args.push(...Array(3).fill(`%${q}%`));
  }
  const db = await getDb();
  const rs = await db.execute({
    sql: `SELECT * FROM registrations ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY id DESC LIMIT 1000`,
    args,
  });
  return rs.rows.map((r) => ({ ...r })) as unknown as Registration[];
}

export async function countByStatus(): Promise<Record<string, number>> {
  const db = await getDb();
  const rs = await db.execute("SELECT status, COUNT(*) AS n FROM registrations GROUP BY status");
  return Object.fromEntries(rs.rows.map((r) => [String(r.status), Number(r.n)]));
}
