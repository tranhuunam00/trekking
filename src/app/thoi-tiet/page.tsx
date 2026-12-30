import type { Metadata } from "next";
import Link from "next/link";
import { WeatherIcon } from "@/components/WeatherIcon";
import { shortDate } from "@/lib/dates";
import { metres } from "@/lib/tours";
import { gearAdvice, getForecasts, verdict } from "@/lib/weather";

export const metadata: Metadata = {
  title: "Thời tiết trên núi",
  description: "Dự báo thời tiết thực tế tại độ cao đỉnh Tây Bắc trong 10 ngày tới: nhiệt độ, độ ẩm, mưa, gió giật và khả năng săn biển mây.",
};

const num = (n: number) => n.toLocaleString("vi-VN");

function scoreTone(score: number) {
  if (score >= 8) return "bg-emerald-50 text-emerald-800 border-emerald-200";
  if (score >= 6.5) return "bg-sky-50 text-sky-900 border-sky-200";
  if (score >= 4.5) return "bg-amber-50 text-amber-900 border-amber-200";
  return "bg-rose-50 text-rose-900 border-rose-200";
}

function CloudBar({ value, tone = "dawn" }: { value: number; tone?: "dawn" | "dusk" }) {
  const fill = tone === "dawn"
    ? value >= 60 ? "bg-amber-500" : "bg-amber-400/75"
    : value >= 60 ? "bg-indigo-600" : "bg-indigo-400/75";
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-16 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className={`h-full rounded-full ${fill}`} style={{ width: `${value}%` }} />
      </div>
      <span className="w-9 text-right text-sm font-medium tabular-nums">{value}%</span>
    </div>
  );
}

function TempRange({ min, max, absMin, absMax }: { min: number; max: number; absMin: number; absMax: number }) {
  const span = Math.max(1, absMax - absMin);
  const left = ((min - absMin) / span) * 100;
  const width = Math.max(10, ((max - min) / span) * 100);
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-8 text-right text-sm text-muted tabular-nums">{min}°</span>
      <div className="relative h-2 w-24 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div
          className="absolute top-0 h-full rounded-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-500"
          style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
        />
      </div>
      <span className="w-8 text-sm font-semibold tabular-nums">{max}°</span>
    </div>
  );
}

export default async function WeatherPage({ searchParams }: { searchParams: Promise<{ dinh?: string }> }) {
  const { dinh } = await searchParams;
  const data = await getForecasts();
  const ranked = data
    ?.filter((p) => p.peak > 2000)
    .map((p) => ({
      ...p,
      best: p.days.slice(0, 7).reduce((a, b) => (b.score > a.score || (b.score === a.score && b.dawn > a.dawn) ? b : a)),
    }))
    .sort((a, b) => b.best.score - a.best.score || b.best.dawn - a.best.dawn)
    .slice(0, 5);

  const current = data?.find((p) => p.slug === dinh) ?? data?.[0];
  const today = current?.days[0];
  const absMin = current ? Math.min(...current.days.map((d) => d.min)) : 0;
  const absMax = current ? Math.max(...current.days.map((d) => d.max)) : 30;

  return (
    <>
      <section className="bg-ink py-14 text-white sm:py-20">
        <div className="wrap">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1 text-sm font-medium text-sun">
            <span className="h-2 w-2 rounded-full bg-sun" aria-hidden="true" />
            Cập nhật theo độ cao đỉnh · Múi giờ Việt Nam
          </p>
          <h1 className="display mt-4 max-w-3xl text-4xl sm:text-6xl">Thời tiết trên núi</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">
            Theo dõi nhiệt độ thực tế tại độ cao đỉnh, xác suất mưa, gió giật và khả năng săn biển mây lúc bình minh — hoàng hôn trong 10 ngày tới.
          </p>
        </div>
      </section>

      {!data || !current || !ranked || !today ? (
        <section className="wrap py-20">
          <h2 className="display text-3xl">Chưa lấy được dự báo</h2>
          <p className="mt-3 max-w-xl text-muted">Nguồn dữ liệu thời tiết đang không phản hồi. Bạn tải lại trang sau vài phút nhé.</p>
          <a href="/thoi-tiet" className="btn btn-sun mt-6">Tải lại</a>
        </section>
      ) : (
        <div className="wrap py-12 sm:py-16">
          {/* Top 5 đỉnh đẹp nhất */}
          <section aria-labelledby="top-peaks">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="top-peaks" className="display text-2xl sm:text-3xl">Top 5 đỉnh đẹp nhất 7 ngày tới</h2>
                <p className="mt-1 text-sm text-muted">Xếp hạng theo độ tạnh ráo, gió nhẹ và khả năng săn biển mây.</p>
              </div>
            </div>
            <ol className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {ranked.map((p, i) => {
                const d = shortDate(p.best.date);
                const active = p.slug === current.slug;
                return (
                  <li
                    key={p.slug}
                    className={`group relative flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                      i === 0
                        ? "border-ink bg-ink text-white shadow-sm"
                        : active
                          ? "border-ink bg-white ring-2 ring-sun/70"
                          : "border-line bg-white hover:border-ink/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className={`inline-flex h-7 items-center rounded-full px-2.5 text-xs font-bold ${i === 0 ? "bg-sun text-deep" : "bg-paper text-ink"}`}>
                          #{i + 1} · {metres(p.peak)}
                        </span>
                        <WeatherIcon kind={p.best.kind} className="h-7 w-7 shrink-0" />
                      </div>
                      <h3 className="mt-3 text-lg font-bold leading-snug">
                        <Link href={`?dinh=${p.slug}#dinh`} className="after:absolute after:inset-0">
                          {p.name}
                        </Link>
                      </h3>
                      <p className={`text-xs ${i === 0 ? "text-white/70" : "text-muted"}`}>
                        Đẹp nhất: {d.weekday}, {d.day}
                      </p>
                    </div>

                    <div className="mt-5">
                      <div className="flex items-baseline justify-between">
                        <p className="display text-3xl tabular-nums">
                          {num(p.best.score)}<span className="text-sm font-medium opacity-70">/10</span>
                        </p>
                        <span className={`text-xs font-semibold ${i === 0 ? "text-sun" : "text-emerald-700"}`}>
                          {verdict(p.best.score)}
                        </span>
                      </div>
                      <div className={`mt-3 space-y-1 border-t pt-3 text-xs ${i === 0 ? "border-white/15 text-white/85" : "border-line text-muted"}`}>
                        <p className="flex justify-between">
                          <span>Nhiệt độ</span>
                          <b className={`tabular-nums ${i === 0 ? "text-white" : "text-ink"}`}>{p.best.min}° – {p.best.max}°</b>
                        </p>
                        <p className="flex justify-between">
                          <span>Biển mây sáng</span>
                          <b className={`tabular-nums ${i === 0 ? "text-sun" : "text-ink"}`}>{p.best.dawn}%</b>
                        </p>
                        <p className="flex justify-between">
                          <span>Mưa</span>
                          <b className={`tabular-nums ${i === 0 ? "text-white" : "text-ink"}`}>
                            {p.best.rain ? `${num(p.best.rain)}mm (${p.best.rainProb}%)` : `Tạnh (${p.best.rainProb}%)`}
                          </b>
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Chi tiết từng đỉnh */}
          <section id="dinh" className="pt-14 sm:pt-16">
            <h2 className="display text-2xl sm:text-3xl">Xem chi tiết theo đỉnh</h2>
            <nav aria-label="Chọn đỉnh núi" className="mt-4 flex flex-wrap gap-2">
              {data.map((p) => {
                const on = p.slug === current.slug;
                return (
                  <Link
                    key={p.slug}
                    href={`?dinh=${p.slug}#dinh`}
                    scroll={false}
                    aria-current={on ? "true" : undefined}
                    className="chip inline-flex items-center gap-1.5 bg-white aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-white"
                  >
                    <span>{p.name}</span>
                    <span className="text-xs opacity-65">{metres(p.peak)}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Card Thời tiết hiện tại */}
            <div className="finder mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-[#153d36] to-deep p-6 text-white sm:p-8">
              <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-white/75">
                    <span>{current.area}</span>
                    <span aria-hidden="true">·</span>
                    <span>Độ cao {metres(current.peak)}</span>
                  </div>
                  <h3 className="display mt-2 text-3xl sm:text-4xl">{current.name}</h3>

                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <div className="flex items-center gap-3">
                      <WeatherIcon kind={current.current.kind} className="h-14 w-14" />
                      <p className="display text-6xl tabular-nums">{current.current.temp}°</p>
                    </div>
                    <div className="border-l border-white/20 pl-5">
                      <p className="text-lg font-semibold">{current.current.label}</p>
                      <p className="text-sm text-white/75">
                        Cảm giác như <b className="text-white">{current.current.feelsLike}°C</b> · Hôm nay {today.min}° – {today.max}°
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                    <p className="text-xs text-white/70">Độ ẩm & Mây</p>
                    <p className="mt-1 text-xl font-bold tabular-nums">{current.current.humidity}%</p>
                    <p className="mt-0.5 text-xs text-white/70">Mây phủ {current.current.cloud}%</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                    <p className="text-xs text-white/70">Gió hiện tại</p>
                    <p className="mt-1 text-xl font-bold tabular-nums">{current.current.wind} km/h</p>
                    <p className="mt-0.5 text-xs text-white/70">Gió giật {current.current.gust} km/h</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                    <p className="text-xs text-white/70">Bình minh / Hoàng hôn</p>
                    <p className="mt-1 text-xl font-bold tabular-nums">{today.sunrise} · {today.sunset}</p>
                    <p className="mt-0.5 text-xs text-white/70">UV tối đa {num(today.uv)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                    <p className="text-xs text-white/70">Biển mây hôm nay</p>
                    <p className="mt-1 text-xl font-bold text-sun tabular-nums">Sáng {today.dawn}%</p>
                    <p className="mt-0.5 text-xs text-white/70">Chiều {today.dusk}%</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
                <p className="text-sm text-white/85">
                  <b className="text-sun">Gợi ý chuẩn bị:</b> {gearAdvice(today.min, today.rain, today.gust)}
                </p>
                <Link href={`/tours/${current.slug}`} className="btn btn-sun min-h-10 px-5 text-sm">
                  Xem lịch trình {current.name}
                </Link>
              </div>
            </div>

            {/* Bảng dự báo 10 ngày */}
            <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white shadow-xs">
              <table className="w-full min-w-[920px] text-left">
                <caption className="sr-only">Dự báo 10 ngày tại đỉnh {current.name}</caption>
                <thead>
                  <tr className="border-b border-line bg-paper/70 text-xs uppercase tracking-wider text-muted">
                    <th scope="col" className="px-5 py-3.5 font-semibold">Ngày</th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">Trời</th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">Đánh giá</th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">Nhiệt độ</th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">Mưa</th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">Gió giật</th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">Mây bình minh</th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">Mây hoàng hôn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {current.days.map((d, i) => {
                    const s = shortDate(d.date);
                    return (
                      <tr key={d.date} className="transition-colors hover:bg-paper/45">
                        <th scope="row" className="whitespace-nowrap px-5 py-4 font-bold">
                          {i === 0 ? "Hôm nay" : s.weekday}{" "}
                          <span className="font-normal text-muted">{s.day}</span>
                        </th>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="inline-flex items-center gap-2 text-sm font-medium">
                            <WeatherIcon kind={d.kind} className="h-6 w-6 shrink-0" />
                            {d.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${scoreTone(d.score)}`}>
                            <span className="tabular-nums">{num(d.score)}</span>
                            <span>·</span>
                            <span>{verdict(d.score)}</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <TempRange min={d.min} max={d.max} absMin={absMin} absMax={absMax} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm tabular-nums">
                          {d.rain > 0 ? (
                            <span className="font-medium text-blue-700">{num(d.rain)}mm <span className="text-muted">({d.rainProb}%)</span></span>
                          ) : (
                            <span className="text-muted">Tạnh ({d.rainProb}%)</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm tabular-nums">
                          <span className={d.gust >= 40 ? "font-semibold text-amber-800" : "text-ink"}>{d.gust} km/h</span>
                        </td>
                        <td className="px-5 py-4"><CloudBar value={d.dawn} tone="dawn" /></td>
                        <td className="px-5 py-4"><CloudBar value={d.dusk} tone="dusk" /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-muted">
              Nguồn dữ liệu: <a href="https://open-meteo.com/" className="underline">Open-Meteo</a> (tính theo toạ độ và độ cao đỉnh). Dự báo từ ngày thứ 7 trở đi chỉ mang tính tham khảo.
            </p>
          </section>
        </div>
      )}
    </>
  );
}
