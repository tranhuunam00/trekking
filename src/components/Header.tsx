"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const nav = [
  ["/#dinh-nui", "Các đỉnh núi"],
  ["/#tours", "Tour trekking"],
  ["/thoi-tiet", "Thời tiết trên núi"],
];

export function Header() {
  const path = usePathname();
  const overlay = path === "/" || path.startsWith("/tours/");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  if (path.startsWith("/admin")) return null;
  const clear = overlay && !scrolled && !open;

  return (
    <header
      className={`${overlay ? "fixed" : "sticky"} inset-x-0 top-0 z-50 transition-colors duration-200 ${
        clear ? "text-white" : "border-b border-line bg-paper text-ink"
      }`}
    >
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" aria-label="Trekk Shot, trang chủ" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav aria-label="Chính" className="hidden items-center gap-8 md:flex">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="font-medium underline-offset-8 hover:underline aria-[current=page]:underline">
              {label}
            </Link>
          ))}
          <Link href="/dang-ky" className="btn btn-sun min-h-11 px-5">Đăng ký tour</Link>
        </nav>
        <button type="button" className="-mr-2 grid h-11 w-11 place-items-center md:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span className="sr-only">{open ? "Đóng menu" : "Mở menu"}</span>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d={open ? "M5 5l14 14M19 5 5 19" : "M3 7h18M3 12h18M3 17h18"} />
          </svg>
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Menu điện thoại" className="wrap flex flex-col gap-1 pb-6 md:hidden">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b border-line py-3.5 text-lg font-medium">
              {label}
            </Link>
          ))}
          <Link href="/dang-ky" onClick={() => setOpen(false)} className="btn btn-sun mt-4">Đăng ký tour</Link>
        </nav>
      )}
    </header>
  );
}
