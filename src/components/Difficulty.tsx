export function Difficulty({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={`Độ khó ${value.toLocaleString("vi-VN")} trên 10`}>
      <span className="flex gap-[3px]" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => {
          const fill = Math.max(0, Math.min(1, value - i));
          return (
            <span key={i} className="relative h-3.5 w-[5px] overflow-hidden rounded-[2px] bg-current/20">
              <span className="absolute inset-x-0 bottom-0 bg-current" style={{ height: `${fill * 100}%` }} />
            </span>
          );
        })}
      </span>
      <span className="font-semibold tabular-nums" aria-hidden="true">{value.toLocaleString("vi-VN")}/10</span>
    </span>
  );
}
