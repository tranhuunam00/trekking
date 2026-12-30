import type { Metadata } from "next";
import Link from "next/link";
import { shortDate } from "@/lib/dates";
import { metres } from "@/lib/tours";
import { getForecasts, verdict } from "@/lib/weather";

export const metadata: Metadata = {
  title: "Thời tiết trên núi",
  description: "Nhiệt độ, mưa, gió giật và ước tính khả năng thấy biển mây tại độ cao đỉnh, 10 ngày tới.",
};

const num = (n: number) => n.toLocaleString("vi-VN");

function Bar({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="h-2 w-16 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <span className="block h-full rounded-full bg-ink" style={{ width: `${value}%` }} />
      </span>
      <span className="tabular-nums">{value}%</span>
    </span>
  );
}

export default async function WeatherPage({ searchParams }: { searchParams: Promise<{ dinh?: string }> }) {
  const { dinh } = await searchParams;
  const data = await getForecasts();
  const ranked = data
    ?.filter((p) => p.peak > 2000)
    .map((p) => ({ ...p, best: p.days.slice(1).reduce((a, b) => (b.score > a.score ? b : a)) }))
    .sort((a, b) => b.best.score - a.best.score || b.best.dawn - a.best.dawn)
    .slice(0, 5);
  const current = data?.find((p) => p.slug === dinh) ?? data?.[0];

  return (
    <>
      <section className="bg-ink py-14 text-white sm:py-20">
        <div className="wrap">
          <h1 className="display max-w-3xl text-4xl sm:text-6xl">Thời tiết trên núi</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">
            Nhiệt độ, mưa và gió tại độ cao đỉnh trong 10 ngày tới, kèm ước tính khả năng thấy biển mây lúc bình minh và hoàng hôn.
          </p>
        </div>
      </section>

      {!data || !current || !ranked ? (
        <section className="wrap py-20">
          <h2 className="display text-3xl">Chưa lấy được dự báo</h2>
          <p className="mt-3 max-w-xl text-muted">Nguồn dữ liệu thời tiết đang không phản hồi. Bạn tải lại trang sau vài phút nhé.</p>
          <a href="/thoi-tiet" className="btn btn-sun mt-6">Tải lại</a>
        </section>
      ) : (
        <div className="wrap py-14 sm:py-20">
          <h2 className="display text-3xl sm:text-4xl">Đỉnh nào đẹp nhất sắp tới</h2>
          <ol className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            {ranked.map((p, i) => {
              const d = shortDate(p.best.date);
              return (
                <li key={p.slug} className={`relative rounded-2xl p-5 ${i ? "bg-white" : "bg-ink text-white"}`}>
                  <h3 className="text-lg font-bold leading-snug">
                    <Link href={`?dinh=${p.slug}#dinh`} className="after:absolute after:inset-0">{p.name}</Link>
                  </h3>
                  <p className="text-sm opacity-80">{metres(p.peak)}</p>
                  <p className="display mt-4 text-4xl tabular-nums">
                    {num(p.best.score)}<span className="text-lg">/10</span>
                  </p>
                  <p className="mt-1 font-semibold">{d.weekday}, {d.day}</p>
                  <p className="mt-3 text-sm">
                    {p.best.min}° đến {p.best.max}°, {p.best.rain ? `mưa ${num(p.best.rain)}mm` : "không mưa"}
                    <br />
                    Biển mây sáng {p.best.dawn}%
                  </p>
                </li>
              );
            })}
          </ol>

          <section id="dinh" className="pt-16">
            <h2 className="display text-3xl sm:text-4xl">{current.name}, {metres(current.peak)}</h2>
            <nav aria-label="Chọn đỉnh núi" className="mt-6 flex flex-wrap gap-2">
              {data.map((p) => {
                const on = p.slug === current.slug;
                return (
                  <Link key={p.slug} href={`?dinh=${p.slug}`} scroll={false} aria-current={on ? "true" : undefined}
                    className="chip inline-flex items-center aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-white">
                    {p.name}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-6 overflow-x-auto rounded-2xl bg-white">
              <table className="w-full min-w-[860px] text-left">
                <caption className="sr-only">Dự báo 10 ngày tại đỉnh {current.name}</caption>
                <thead>
                  <tr className="border-b border-line text-sm text-muted">
                    {["Ngày", "Đánh giá", "Nhiệt độ", "Mưa", "Gió giật", "Biển mây bình minh", "Biển mây hoàng hôn"].map((h) => (
                      <th key={h} scope="col" className="whitespace-nowrap px-5 py-3.5 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {current.days.map((d, i) => {
                    const s = shortDate(d.date);
                    return (
                      <tr key={d.date} className="border-b border-line last:border-0">
                        <th scope="row" className="whitespace-nowrap px-5 py-4 font-bold">{i ? s.weekday : "Hôm nay"} <span className="font-normal text-muted">{s.day}</span></th>
                        <td className="whitespace-nowrap px-5 py-4"><b className="tabular-nums">{num(d.score)}</b> · {verdict(d.score)}</td>
                        <td className="whitespace-nowrap px-5 py-4 tabular-nums">{d.min}° đến {d.max}°</td>
                        <td className="whitespace-nowrap px-5 py-4 tabular-nums">{d.rain ? `${num(d.rain)}mm` : "Không mưa"}</td>
                        <td className="whitespace-nowrap px-5 py-4 tabular-nums">{d.gust}km/h</td>
                        <td className="px-5 py-4"><Bar value={d.dawn} /></td>
                        <td className="px-5 py-4"><Bar value={d.dusk} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-5">
              <p className="max-w-2xl text-sm text-muted">
                Điểm và biển mây là ước tính từ mây thấp, mưa và gió. Từ ngày thứ bảy trở đi chỉ nên tham khảo. Dữ liệu:{" "}
                <a href="https://open-meteo.com/" className="underline">Open-Meteo</a>.
              </p>
              <Link href={`/tours/${current.slug}`} className="btn btn-sun">Xem tour {current.name}</Link>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
