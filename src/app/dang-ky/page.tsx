import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { todayVN } from "@/lib/dates";
import { tours } from "@/lib/tours";

export const metadata: Metadata = { title: "Đăng ký tour" };
export const revalidate = 3600;

export default function Page() {
  return (
    <section className="bg-ink py-14 text-white sm:py-20">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.25fr]">
        <div>
          <h1 className="display text-4xl sm:text-6xl">Đăng ký tour</h1>
          <p className="mt-5 max-w-md text-lg text-white/85">
            Chọn tour, ngày đi và để lại số điện thoại. Trekk Shot gọi lại để xác nhận trước khi bạn thanh toán.
          </p>
        </div>
        <BookingForm today={todayVN()} options={tours.map(({ slug, name, price }) => ({ slug, name, price }))} />
      </div>
    </section>
  );
}
