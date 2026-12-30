import "server-only";
import { peakLabel, peaks } from "./tours";

export type Day = {
  date: string;
  min: number;
  max: number;
  rain: number;
  gust: number;
  /** Ước tính khả năng thấy biển mây, 0-100 */
  dawn: number;
  dusk: number;
  score: number;
};
export type PeakForecast = { slug: string; name: string; peak: number; days: Day[] };

type Raw = {
  hourly: { time: string[]; cloud_cover_low: (number | null)[]; cloud_cover_mid: (number | null)[]; precipitation: (number | null)[]; wind_gusts_10m: (number | null)[] };
  daily: { time: string[]; temperature_2m_max: (number | null)[]; temperature_2m_min: (number | null)[]; precipitation_sum: (number | null)[]; wind_gusts_10m_max: (number | null)[] };
};

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/**
 * Biển mây cần mây thấp dày dưới đỉnh, tầng giữa quang, không mưa, gió vừa.
 * Mây thấp phủ kín 100% thường nghĩa là đỉnh cũng nằm trong mây nên điểm giảm lại.
 */
function cloudSea(low: number, mid: number, rain: number, gust: number) {
  const base = low <= 65 ? (low / 65) * 85 : 85 - ((low - 65) / 35) * 40;
  return Math.round(clamp(base - mid * 0.3 - rain * 25 - Math.max(0, gust - 35) * 1.2, 0, 95) / 5) * 5;
}

function parse(raw: Raw): Day[] {
  const { hourly: h, daily: d } = raw;
  return d.time.flatMap((date, i) => {
    const max = d.temperature_2m_max[i], min = d.temperature_2m_min[i];
    if (max == null || min == null) return [];
    const at = (from: number, to: number) => {
      const ix = h.time.flatMap((t, k) => (t.startsWith(date) && +t.slice(11, 13) >= from && +t.slice(11, 13) <= to ? [k] : []));
      const pick = (a: (number | null)[]) => avg(ix.map((k) => a[k] ?? 0));
      return cloudSea(pick(h.cloud_cover_low), pick(h.cloud_cover_mid), pick(h.precipitation), pick(h.wind_gusts_10m));
    };
    const rain = d.precipitation_sum[i] ?? 0, gust = d.wind_gusts_10m_max[i] ?? 0;
    const dawn = at(5, 7), dusk = at(16, 18);
    const score = clamp(6 + Math.max(dawn, dusk) / 25 - Math.min(5, rain * 0.6) - Math.max(0, gust - 35) / 10 - (min < -2 ? 0.5 : 0), 0, 10);
    return [{ date, min: Math.round(min), max: Math.round(max), rain: Math.round(rain * 10) / 10, gust: Math.round(gust), dawn, dusk, score: Math.round(score * 2) / 2 }];
  });
}

/** Trả về null khi không lấy được dự báo. Kết quả được giữ lại 30 phút. */
export async function getForecasts(): Promise<PeakForecast[] | null> {
  const list = peaks;
  const q = new URLSearchParams({
    latitude: list.map((p) => p.coords[0]).join(),
    longitude: list.map((p) => p.coords[1]).join(),
    elevation: list.map((p) => p.peak).join(),
    hourly: "cloud_cover_low,cloud_cover_mid,precipitation,wind_gusts_10m",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_gusts_10m_max",
    timezone: "Asia/Bangkok",
    forecast_days: "10",
  });
  const base = process.env.WEATHER_API_URL || "https://api.open-meteo.com/v1/forecast";
  try {
    const res = await fetch(`${base}?${q}`, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = (await res.json()) as Raw[];
    if (!Array.isArray(raw) || raw.length !== list.length) throw new Error("Dữ liệu trả về không đúng dạng");
    return list.map((p, i) => ({ slug: p.slug, name: peakLabel(p.name), peak: p.peak, days: parse(raw[i]) }));
  } catch (e) {
    console.error("Không lấy được dự báo thời tiết:", e);
    return null;
  }
}

export const verdict = (s: number) => (s >= 7.5 ? "Rất đáng đi" : s >= 5.5 ? "Đi được" : s >= 3.5 ? "Cân nhắc" : "Nên dời ngày");
