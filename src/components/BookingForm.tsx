"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { register, type BookingState } from "@/app/dang-ky/actions";
import { addDays, viDate } from "@/lib/dates";
import { vnd } from "@/lib/tours";

type Option = { slug: string; name: string; price: number };

export function BookingForm({ options, fixed, initial, today }: { options: Option[]; fixed?: boolean; initial?: string; today: string }) {
  const [state, action, pending] = useActionState<BookingState, FormData>(register, {});
  const [slug, setSlug] = useState(initial ?? "");
  const [guests, setGuests] = useState(1);
  const [again, setAgain] = useState<BookingState | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const tour = options.find((o) => o.slug === slug);
  const v = state.values ?? {};
  const err = state.errors ?? {};
  const success = state.ok && again !== state;

  useEffect(() => {
    if (state.ok) done.current?.focus();
    else if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (success)
    return (
      <div ref={done} tabIndex={-1} role="status" className="rounded-2xl bg-white p-6 outline-none sm:p-8">
        <h3 className="display text-2xl">Đã nhận đăng ký của bạn</h3>
        <p className="mt-3 text-muted">
          {v.tour && v.date ? (
            <>
              {options.find((o) => o.slug === v.tour)?.name}, ngày {viDate(v.date)}, {v.guests} khách. Trekk Shot sẽ gọi số{" "}
              <b className="text-ink">{v.phone}</b> để xác nhận lịch và chi phí. Bạn chưa cần thanh toán gì.
            </>
          ) : (
            "Trekk Shot sẽ liên hệ lại với bạn."
          )}
        </p>
        <button type="button" className="btn btn-line mt-6" onClick={() => setAgain(state)}>
          Đăng ký thêm tour khác
        </button>
      </div>
    );

  const field = (name: keyof typeof err) => ({
    id: `f-${name}`,
    name,
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": err[name] ? `e-${name}` : undefined,
    className: "field",
  });
  const error = (name: keyof typeof err) =>
    err[name] && (
      <p id={`e-${name}`} className="mt-1.5 text-sm text-danger">
        {err[name]}
      </p>
    );

  return (
    <form ref={form} action={action} noValidate className="rounded-2xl bg-white p-5 text-ink sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        {fixed ? (
          <input type="hidden" name="tour" value={slug} />
        ) : (
          <div className="sm:col-span-2">
            <label htmlFor="f-tour" className="label">Tour</label>
            <select {...field("tour")} value={slug} onChange={(e) => setSlug(e.target.value)}>
              <option value="">Chọn tour</option>
              {options.map((o) => (
                <option key={o.slug} value={o.slug}>
                  {o.name} · {vnd(o.price)}
                </option>
              ))}
            </select>
            {error("tour")}
          </div>
        )}
        <div>
          <label htmlFor="f-date" className="label">Ngày muốn đi</label>
          <input {...field("date")} type="date" min={addDays(today, 1)} max={addDays(today, 365)} defaultValue={v.date} />
          {error("date")}
        </div>
        <div>
          <label htmlFor="f-guests" className="label">Số khách</label>
          <input
            {...field("guests")}
            type="number"
            inputMode="numeric"
            min={1}
            max={40}
            value={guests || ""}
            onChange={(e) => setGuests(Number(e.target.value))}
          />
          {error("guests")}
        </div>
        <div>
          <label htmlFor="f-name" className="label">Họ tên</label>
          <input {...field("name")} type="text" autoComplete="name" maxLength={80} defaultValue={v.name} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="f-phone" className="label">Số điện thoại</label>
          <input {...field("phone")} type="tel" autoComplete="tel" placeholder="0912 345 678" defaultValue={v.phone} />
          {error("phone")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-note" className="label">
            Ghi chú <span className="font-normal text-muted">(không bắt buộc)</span>
          </label>
          <textarea {...field("note")} rows={3} maxLength={1000} placeholder="Ăn chay, có trẻ em, cần thuê đồ..." defaultValue={v.note} />
          {error("note")}
        </div>
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            Website <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </div>

      {tour && guests > 0 && (
        <p className="mt-6 flex items-baseline justify-between gap-4 border-t border-line pt-5">
          <span className="text-muted">
            Tạm tính, {guests} khách
          </span>
          <span className="display text-2xl tabular-nums">{vnd(tour.price * guests)}</span>
        </p>
      )}
      {state.message && (
        <p role="alert" className="mt-5 rounded-xl bg-danger/10 px-4 py-3 text-danger">
          {state.message}
        </p>
      )}
      <button className="btn btn-sun mt-5 w-full" disabled={pending}>
        {pending ? "Đang gửi..." : "Gửi đăng ký"}
      </button>
      <p className="mt-3 text-sm text-muted">
        Gửi đăng ký chưa mất phí. Số điện thoại chỉ dùng để Trekk Shot gọi tư vấn chuyến đi này.
      </p>
    </form>
  );
}
