import Image from "next/image";
import Link from "next/link";
import { Peaks } from "@/components/Peaks";
import { TourList } from "@/components/TourList";
import { level, levelLabel, metres, peaks, tours, vnd } from "@/lib/tours";

const guide = [
  ["easy", "Chưa từng leo núi, hoặc đi cùng trẻ em và bố mẹ. Đi bộ được 5km không mệt là đủ.", "lao-than"],
  ["medium", "Đã đi một vài cung ngắn, có tập thể dục đều. Leo dốc liên tục 3 đến 4 tiếng.", "lung-cung"],
  ["hard", "Đã quen balo và ngủ lán. Có đoạn dây, thang, vách đá hoặc ngày đi hơn 12km.", "ky-quan-san"],
] as const;

const steps = [
  ["Bạn gửi đăng ký", "Chọn tour, ngày và số khách. Không cần tạo tài khoản, chưa mất phí."],
  ["Trekk Shot gọi lại", "Xác nhận lịch, chi phí, cách đặt cọc và hỏi nhanh về thể lực của bạn."],
  ["Chuẩn bị đồ", "Xem danh sách đồ cần mang ở trang tour và dự báo thời tiết trên đỉnh."],
  ["Lên đường", "Gặp leader và đoàn ở điểm hẹn, phần còn lại là đi bộ."],
];

export default function Home() {
  const high = peaks.filter((p) => p.peak >= 2700).length;
  return (
    <>
      <section className="relative isolate flex min-h-[92svh] items-end overflow-hidden bg-deep text-white">
        <Image src="/hero.webp" alt="" fill preload sizes="100vw" className="-z-10 object-cover object-[68%_50%]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(11_34_30/.88),rgb(11_34_30/.5)_38%,transparent_72%),linear-gradient(to_bottom,rgb(11_34_30/.45),transparent_22%)]" />
        <div className="wrap pb-14 pt-36 sm:pb-20">
          <h1 className="display max-w-4xl text-[clamp(2.7rem,7.4vw,6.2rem)]">Cuối tuần này, lên trên mây</h1>
          <p className="mt-6 max-w-xl text-lg text-white/90">
            {tours.length} cung trekking từ Hà Nội tới nóc nhà Đông Dương. Xe, chỗ ngủ, bữa ăn và người dẫn đường đã có, bạn chỉ cần chọn đỉnh.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#tours" className="btn btn-sun">Chọn tour</Link>
            <Link href="/thoi-tiet" className="btn btn-ghost">Xem thời tiết trên núi</Link>
          </div>
        </div>
      </section>

      <section id="dinh-nui" className="wrap pt-20 sm:pt-28">
        <h2 className="display text-4xl sm:text-5xl">Các đỉnh núi</h2>
        <p className="mb-8 mt-4 max-w-2xl text-lg text-muted">
          {high} đỉnh cao trên 2.700m, cùng vài ngọn thấp hơn để tập chân. Chọn một đỉnh để xem nhanh. Hình khối mang tính minh hoạ.
        </p>
        <Peaks />
      </section>

      <section id="tours" className="wrap py-20 sm:py-28">
        <h2 className="display text-4xl sm:text-5xl">Tour trekking</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">Lọc theo số ngày bạn có và sức của bạn. Lần đầu đi thì bắt đầu với Lảo Thẩn hoặc Hàm Lợn.</p>
        <TourList />
      </section>

      <section className="bg-white py-20 sm:py-28">
        <div className="wrap">
          <h2 className="display max-w-2xl text-4xl sm:text-5xl">Chưa biết sức mình tới đâu?</h2>
          <div className="mt-10 divide-y divide-line border-y border-line">
            {guide.map(([lv, text, slug]) => {
              const t = tours.find((x) => x.slug === slug)!;
              return (
                <div key={lv} className="grid gap-3 py-7 md:grid-cols-[220px_1fr_auto] md:items-center md:gap-10">
                  <h3 className="display text-2xl">
                    {levelLabel[lv]}
                    <span className="mt-1 block text-base font-normal tracking-normal text-muted">
                      {tours.filter((x) => level(x.difficulty) === lv).length} tour
                    </span>
                  </h3>
                  <p className="max-w-xl">{text}</p>
                  <Link href={`/tours/${slug}`} className="font-semibold underline decoration-sun decoration-[3px] underline-offset-[6px] hover:decoration-ink">
                    Thử {t.name}, {metres(t.peak!)}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-ink py-20 text-white sm:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="display text-4xl sm:text-5xl">Từ lúc đăng ký tới lúc đi</h2>
            <p className="mt-5 text-lg text-white/80">Giá từ {vnd(Math.min(...tours.map((t) => t.price)))} một khách.</p>
            <Link href="/dang-ky" className="btn btn-sun mt-8">Đăng ký tour</Link>
          </div>
          <ol className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {steps.map(([t, d], i) => (
              <li key={t}>
                <p className="display text-3xl text-sun" aria-hidden="true">{i + 1}</p>
                <h3 className="mt-2 text-lg font-bold">{t}</h3>
                <p className="mt-1 text-white/80">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
