import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/BookingForm";
import { Difficulty } from "@/components/Difficulty";
import { RouteProfile } from "@/components/Route";
import { TourCard } from "@/components/TourCard";
import { todayVN } from "@/lib/dates";
import { excluded, included, itinerary, packing } from "@/lib/itinerary";
import { distance, getTour, metres, peakLabel, peaks, tours, vnd } from "@/lib/tours";

export const revalidate = 3600; // ngày sớm nhất trong form luôn theo hôm nay
export const generateStaticParams = () => tours.map((t) => ({ slug: t.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTour((await params).slug);
  if (!t) return {};
  return { title: `Tour ${t.name}${t.peak ? ` ${metres(t.peak)}` : ""}`, description: t.summary, openGraph: { images: [`/tours/${t.slug}.webp`] } };
}

const List = ({ items }: { items: string[] }) => (
  <ul className="mt-4 space-y-2.5">
    {items.map((i) => (
      <li key={i} className="border-b border-line pb-2.5 last:border-0">{i}</li>
    ))}
  </ul>
);

export default async function TourPage({ params }: Props) {
  const t = getTour((await params).slug);
  if (!t) notFound();
  const km = distance(t);
  const forecast = peaks.find((p) => p.peak === t.peak && p.coords[0] === t.coords?.[0]);
  const similar = tours
    .filter((o) => o.slug !== t.slug)
    .sort((a, b) => Math.abs(a.difficulty - t.difficulty) - Math.abs(b.difficulty - t.difficulty))
    .slice(0, 3);
  const facts = [
    t.peak && ["Độ cao đỉnh", metres(t.peak)],
    ["Thời gian", t.durationLabel],
    km && ["Quãng đường", `${km}km`],
  ].filter((f): f is string[] => !!f);

  return (
    <>
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-deep text-white">
        <Image src={`/tours/${t.slug}.webp`} alt="" fill preload sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(11_34_30/.92),rgb(11_34_30/.6)_50%,transparent_90%),linear-gradient(to_bottom,rgb(11_34_30/.5),transparent_24%)]" />
        <div className="wrap pb-12 pt-32">
          <p className="text-white/85">
            <Link href="/#tours" className="underline underline-offset-4">Tour trekking</Link> · {t.area}
          </p>
          <h1 className="display mt-3 text-[clamp(2.5rem,6.5vw,5.2rem)]">{t.name}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/90">{t.summary}</p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-white/80">{k}</dt>
                <dd className="display text-2xl tabular-nums">{v}</dd>
              </div>
            ))}
            <div>
              <dt className="text-sm text-white/80">Độ khó</dt>
              <dd className="mt-1.5"><Difficulty value={t.difficulty} /></dd>
            </div>
            <div>
              <dt className="text-sm text-white/80">Giá mỗi khách</dt>
              <dd className="display text-2xl tabular-nums">
                {vnd(t.price)} {t.oldPrice && <s className="ml-1 text-base font-normal tracking-normal text-white/75">{vnd(t.oldPrice)}</s>}
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#dang-ky" className="btn btn-sun">Đăng ký giữ chỗ</a>
            {forecast && <Link href={`/thoi-tiet?dinh=${forecast.slug}#dinh`} className="btn btn-ghost">Thời tiết {peakLabel(t.name)}</Link>}
          </div>
        </div>
      </section>

      <div className="wrap space-y-20 py-16 sm:py-24">
        <section className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div>
            <h2 className="display text-3xl sm:text-4xl">Về cung này</h2>
            <p className="mt-5 max-w-[62ch] text-lg">{t.about}</p>
          </div>
          <div className="self-start rounded-2xl bg-sun/25 p-6">
            <h3 className="text-lg font-bold">Leader dặn trước</h3>
            <p className="mt-2">{t.advice}</p>
            <p className="mt-3 text-sm">Có bệnh tim mạch, huyết áp hoặc hô hấp thì hỏi ý kiến bác sĩ trước khi đăng ký.</p>
          </div>
        </section>

        {t.peak && t.dailyKm && (
          <section>
            <h2 className="display mb-6 text-3xl sm:text-4xl">Cung đường</h2>
            <RouteProfile tour={t} />
          </section>
        )}

        <section>
          <h2 className="display text-3xl sm:text-4xl">Lịch trình dự kiến</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {itinerary(t).map((d) => (
              <div key={d.label} className="grid gap-4 py-7 md:grid-cols-[280px_1fr] md:gap-10">
                <div>
                  <p className="font-semibold text-muted">{d.label}{d.km ? ` · ${d.km}km` : ""}</p>
                  <h3 className="display mt-1 text-xl">{d.title}</h3>
                </div>
                <dl className="space-y-3">
                  {d.steps.map(([time, text]) => (
                    <div key={time} className="grid gap-x-6 sm:grid-cols-[150px_1fr]">
                      <dt className="font-semibold">{time}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-10 md:grid-cols-3">
          <div><h2 className="display text-2xl">Giá đã gồm</h2><List items={included(t)} /></div>
          <div><h2 className="display text-2xl">Chưa gồm</h2><List items={excluded} /></div>
          <div><h2 className="display text-2xl">Bạn cần mang</h2><List items={packing(t)} /></div>
        </section>
      </div>

      <section id="dang-ky" className="scroll-mt-16 bg-ink py-16 text-white sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <h2 className="display text-4xl sm:text-5xl">Đăng ký {t.name}</h2>
            <p className="mt-5 max-w-md text-lg text-white/85">
              Để lại ngày muốn đi và số điện thoại. Trekk Shot gọi lại để xác nhận lịch, chi phí, cách đặt cọc và điều kiện đổi huỷ trước khi bạn thanh toán.
            </p>
          </div>
          <BookingForm fixed initial={t.slug} today={todayVN()} options={[{ slug: t.slug, name: t.name, price: t.price }]} />
        </div>
      </section>

      <section className="wrap py-16 sm:py-24">
        <h2 className="display text-3xl sm:text-4xl">Tour có độ khó tương tự</h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {similar.map((o) => <li key={o.slug} className="grid"><TourCard tour={o} /></li>)}
        </ul>
      </section>
    </>
  );
}
