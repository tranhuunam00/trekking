import { metres, type Tour } from "@/lib/tours";

/** Mặt cắt cung đường, dựng từ số km mỗi ngày và độ cao đỉnh. Chỉ minh hoạ. */
export function RouteProfile({ tour: t }: { tour: Tour }) {
  const days = t.dailyKm;
  if (!t.peak || !days) return null;
  const total = days.reduce((a, b) => a + b, 0);
  const W = 1000, B = 250;
  // Đỉnh nằm ở khoảng 35% ngày áp chót (hoặc giữa ngày nếu đi trong ngày)
  const top = days.length === 1 ? total * 0.5 : days.length === 2 ? days[0] + days[1] * 0.3 : days[0] + days[1] * 0.55;
  const y = (km: number) => {
    const up = km <= top;
    const f = up ? km / top : (total - km) / (total - top);
    const wave = Math.sin(km * 2.3) * 0.022 + Math.sin(km * 5.1 + 1) * 0.012;
    const h = Math.pow(f, up ? 0.92 : 0.85) + wave * Math.sin(Math.PI * f) * 2;
    return 215 - h * 165;
  };
  const pts = Array.from({ length: 141 }, (_, i) => (i / 140) * total);
  const line = [...pts, top].sort((a, b) => a - b).map((k) => `${((k / total) * W).toFixed(1)},${y(k).toFixed(1)}`).join(" ");
  const nights = days.slice(0, -1).map((_, i) => days.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const X = (k: number) => (k / total) * 100;
  return (
    <figure className="overflow-hidden rounded-2xl bg-ink text-white">
      <div className="relative px-5 sm:px-6 pb-5 pt-10">
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${B}`} preserveAspectRatio="none" className="h-56 w-full" aria-hidden="true">
            <polygon points={`0,${B} ${line} ${W},${B}`} fill="#1f5145" />
            <polyline points={line} fill="none" stroke="var(--color-sun)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            {nights.map((k) => (
              <line key={k} x1={(k / total) * W} x2={(k / total) * W} y1={y(k)} y2={B} stroke="#fff" strokeOpacity=".45" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <span className="absolute -translate-x-1/2 whitespace-nowrap font-bold" style={{ left: `${X(top)}%`, top: `${(y(top) / B) * 100 - 15}%` }}>
            Đỉnh {metres(t.peak)}
          </span>
          {nights.map((k, i) => (
            <span key={k} className="absolute -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 text-sm" style={{ left: `${X(k)}%`, bottom: "6%" }}>
              Lán đêm {i + 1}
            </span>
          ))}
        </div>
        <div className="mt-3 flex text-sm text-white/85">
          {days.map((d, i) => (
            <span key={i} style={{ width: `${X(d)}%` }}>{days.length > 1 ? `Ngày ${i + 1}, ` : ""}{d}km</span>
          ))}
        </div>
        <figcaption className="mt-3 text-sm text-white/70">Hình minh hoạ theo số km mỗi ngày, không dùng để dẫn đường.</figcaption>
      </div>
    </figure>
  );
}
