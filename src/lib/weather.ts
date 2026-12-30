import "server-only";
import { peakLabel, peaks } from "./tours";

export type WeatherKind = "sun" | "partly-cloudy" | "cloudy" | "fog" | "drizzle" | "rain" | "storm" | "snow";

export type CurrentWeather = {
  temp: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  gust: number;
  cloud: number;
  code: number;
  label: string;
  kind: WeatherKind;
};

export type Day = {
  date: string;
  min: number;
  max: number;
  rain: number;
  rainProb: number;
  wind: number;
  gust: number;
  uv: number;
  sunrise: string;
  sunset: string;
  code: number;
  label: string;
  kind: WeatherKind;
  /** Ước tính khả năng thấy biển mây, 0-100 */
  dawn: number;
  dusk: number;
  score: number;
};

export type PeakForecast = {
  slug: string;
  name: string;
  area: string;
  peak: number;
  updatedAt: string;
  current: CurrentWeather;
  days: Day[];
};

type Raw = {
  current: {
    time: string;
    temperature_2m: number | null;
    apparent_temperature: number | null;
    relative_humidity_2m: number | null;
    weather_code: number | null;
    wind_speed_10m: number | null;
    wind_gusts_10m: number | null;
    cloud_cover: number | null;
  };
  hourly: {
    time: string[];
    cloud_cover_low: (number | null)[];
    cloud_cover_mid: (number | null)[];
    cloud_cover_high: (number | null)[];
    relative_humidity_2m: (number | null)[];
    precipitation: (number | null)[];
    wind_gusts_10m: (number | null)[];
  };
  daily: {
    time: string[];
    weather_code: (number | null)[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    precipitation_sum: (number | null)[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: (number | null)[];
    wind_gusts_10m_max: (number | null)[];
    uv_index_max: (number | null)[];
    sunrise: (string | null)[];
    sunset: (string | null)[];
  };
};

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

export function describeWmo(code: number): { label: string; kind: WeatherKind } {
  if (code === 0) return { label: "Trời quang", kind: "sun" };
  if (code === 1) return { label: "Ít mây", kind: "sun" };
  if (code === 2) return { label: "Có mây", kind: "partly-cloudy" };
  if (code === 3) return { label: "Nhiều mây", kind: "cloudy" };
  if (code === 45 || code === 48) return { label: "Sương mù", kind: "fog" };
  if (code >= 51 && code <= 57) return { label: "Mưa phùn", kind: "drizzle" };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: code >= 65 || code === 82 ? "Mưa to" : "Mưa rào", kind: "rain" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: "Băng tuyết", kind: "snow" };
  if (code >= 95) return { label: "Mưa dông", kind: "storm" };
  return { label: "Có mây", kind: "partly-cloudy" };
}

/**
 * Biển mây đẹp cần: mây thấp dày vừa phải dưới đỉnh (35-85%), tầng giữa/cao tương đối thoáng,
 * độ ẩm cao (>= 70%), không mưa và gió không quá mạnh.
 */
function cloudSea(low: number, mid: number, high: number, humidity: number, rain: number, gust: number) {
  if (rain >= 1.5) return 0;
  // Đường cong chuông: mây thấp 55-75% là đẹp nhất; 100% dễ bị mù trắng trên đỉnh
  const lowScore = low <= 65 ? (low / 65) * 85 : 85 - ((low - 65) / 35) * 35;
  const humidityBonus = humidity >= 75 ? 10 : humidity >= 60 ? 4 : -10;
  const penalty = mid * 0.32 + high * 0.12 + rain * 28 + Math.max(0, gust - 30) * 1.1;
  return Math.round(clamp(lowScore + humidityBonus - penalty, 0, 95) / 5) * 5;
}

function hhmm(iso: string | null | undefined) {
  if (!iso) return "--:--";
  const idx = iso.indexOf("T");
  return idx >= 0 ? iso.slice(idx + 1, idx + 6) : "--:--";
}

function parse(raw: Raw): { updatedAt: string; current: CurrentWeather; days: Day[] } {
  const { current: c, hourly: h, daily: d } = raw;
  const cCode = c.weather_code ?? 2;
  const cDesc = describeWmo(cCode);
  const current: CurrentWeather = {
    temp: Math.round(c.temperature_2m ?? 0),
    feelsLike: Math.round(c.apparent_temperature ?? c.temperature_2m ?? 0),
    humidity: Math.round(c.relative_humidity_2m ?? 0),
    wind: Math.round(c.wind_speed_10m ?? 0),
    gust: Math.round(c.wind_gusts_10m ?? 0),
    cloud: Math.round(c.cloud_cover ?? 0),
    code: cCode,
    label: cDesc.label,
    kind: cDesc.kind,
  };

  const days = d.time.flatMap((date, i) => {
    const max = d.temperature_2m_max[i];
    const min = d.temperature_2m_min[i];
    if (max == null || min == null) return [];

    const at = (from: number, to: number) => {
      const ix = h.time.flatMap((t, k) => (t.startsWith(date) && +t.slice(11, 13) >= from && +t.slice(11, 13) <= to ? [k] : []));
      const pick = (a: (number | null)[]) => avg(ix.map((k) => a[k] ?? 0));
      return cloudSea(
        pick(h.cloud_cover_low),
        pick(h.cloud_cover_mid),
        pick(h.cloud_cover_high),
        pick(h.relative_humidity_2m),
        pick(h.precipitation),
        pick(h.wind_gusts_10m),
      );
    };

    const code = d.weather_code[i] ?? 2;
    const desc = describeWmo(code);
    const rain = Math.round((d.precipitation_sum[i] ?? 0) * 10) / 10;
    const rainProb = Math.round(d.precipitation_probability_max[i] ?? 0);
    const wind = Math.round(d.wind_speed_10m_max[i] ?? 0);
    const gust = Math.round(d.wind_gusts_10m_max[i] ?? 0);
    const uv = Math.round((d.uv_index_max[i] ?? 0) * 10) / 10;
    const dawn = at(5, 7);
    const dusk = at(16, 18);

    // Điểm tổng hợp thực tế: trời tạnh ráo gió nhẹ vốn đã đẹp (~9 điểm), biển mây cộng thêm tới +1 điểm.
    let score = 9.0 + (Math.max(dawn, dusk) / 100) * 1.0;
    score -= Math.min(4.5, rain * 0.45);
    score -= Math.max(0, rainProb - 35) * 0.035;
    score -= Math.max(0, gust - 30) * 0.09;
    if (desc.kind === "storm") score -= 2.5;
    if (desc.kind === "rain" && rain >= 10) score -= 1.0;
    if (min < 2) score -= 0.5;
    if (min < -2) score -= 0.5;

    return [
      {
        date,
        min: Math.round(min),
        max: Math.round(max),
        rain,
        rainProb,
        wind,
        gust,
        uv,
        sunrise: hhmm(d.sunrise[i]),
        sunset: hhmm(d.sunset[i]),
        code,
        label: desc.label,
        kind: desc.kind,
        dawn,
        dusk,
        score: Math.round(clamp(score, 1, 10) * 2) / 2,
      },
    ];
  });

  return { updatedAt: c.time, current, days };
}

/** Trả về null khi không lấy được dự báo. Kết quả được giữ lại 30 phút. */
export async function getForecasts(): Promise<PeakForecast[] | null> {
  const list = peaks;
  const q = new URLSearchParams({
    latitude: list.map((p) => p.coords[0]).join(),
    longitude: list.map((p) => p.coords[1]).join(),
    elevation: list.map((p) => p.peak).join(),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_gusts_10m,cloud_cover",
    hourly: "cloud_cover_low,cloud_cover_mid,cloud_cover_high,relative_humidity_2m,precipitation,wind_gusts_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max,sunrise,sunset",
    timezone: "Asia/Ho_Chi_Minh",
    forecast_days: "10",
  });
  const base = process.env.WEATHER_API_URL || "https://api.open-meteo.com/v1/forecast";
  try {
    const res = await fetch(`${base}?${q}`, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = (await res.json()) as Raw[];
    if (!Array.isArray(raw) || raw.length !== list.length) throw new Error("Dữ liệu trả về không đúng dạng");
    return list.map((p, i) => {
      const parsed = parse(raw[i]);
      return {
        slug: p.slug,
        name: peakLabel(p.name),
        area: p.area,
        peak: p.peak,
        updatedAt: parsed.updatedAt,
        current: parsed.current,
        days: parsed.days,
      };
    });
  } catch (e) {
    console.error("Không lấy được dự báo thời tiết:", e);
    return null;
  }
}

export const verdict = (s: number) =>
  s >= 8 ? "Rất đẹp" : s >= 6.5 ? "Thuận lợi" : s >= 4.5 ? "Cân nhắc" : "Nên dời ngày";

export function gearAdvice(minTemp: number, rain: number, gust: number): string {
  const parts: string[] = [];
  if (minTemp <= 5) parts.push("Áo phao/giữ nhiệt dày, mũ len và găng tay giữ ấm ban đêm");
  else if (minTemp <= 12) parts.push("Áo gió + lớp giữ nhiệt mỏng cho buổi tối trên lán");
  else parts.push("Quần áo nhanh khô thoáng mát, thêm áo khoác gió nhẹ");

  if (rain >= 2) parts.push("áo mưa bộ & bọc balo chống nước");
  if (gust >= 35) parts.push("gió giật mạnh trên sống núi, mang bịt tai");
  return parts.join("; ") + ".";
}
