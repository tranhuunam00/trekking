/** Khung ngắm máy ảnh bắt trọn một đỉnh núi, đỉnh nhô khỏi khung. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <path d="M4 17v-7a4 4 0 0 1 4-4h6M34 6h6a4 4 0 0 1 4 4v7M4 31v7a4 4 0 0 0 4 4h6M34 42h6a4 4 0 0 0 4-4v-7" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M8 35 22.6 8.6a1.6 1.6 0 0 1 2.8 0L40 35Z" fill="currentColor" />
      <path d="m24 7.8 6.4 11.6-3.6 3-3.1-3.2-3.3 4-3-3.6Z" fill="var(--color-sun)" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="display whitespace-nowrap text-[1.35rem] leading-none">Trekk Shot</span>
    </span>
  );
}
