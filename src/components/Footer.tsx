import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  const contacts = [
    site.phone && { label: `Gọi ${site.phone}`, href: `tel:${site.phone}` },
    site.zalo && { label: `Zalo ${site.zalo}`, href: `https://zalo.me/${site.zalo}` },
    site.email && { label: site.email, href: `mailto:${site.email}` },
    site.facebook && { label: "Facebook", href: site.facebook },
    site.tiktok && { label: "TikTok", href: site.tiktok },
  ].filter((c) => !!c);
  return (
    <footer className="bg-deep py-14 text-white">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-white/75">Tour trekking Tây Bắc và các cung gần Hà Nội.</p>
        </div>
        <nav aria-label="Chân trang" className="flex flex-col items-start gap-3">
          <Link href="/#tours" className="hover:underline">Tour trekking</Link>
          <Link href="/thoi-tiet" className="hover:underline">Thời tiết trên núi</Link>
          <Link href="/dang-ky" className="hover:underline">Đăng ký tour</Link>
        </nav>
        {(contacts.length > 0 || site.address) && (
          <address className="flex flex-col items-start gap-3 not-italic">
            {contacts.map((c) => (
              <a key={c.href} href={c.href} className="hover:underline">{c.label}</a>
            ))}
            {site.address && <span className="text-white/75">{site.address}</span>}
          </address>
        )}
      </div>
      <p className="wrap mt-12 text-sm text-white/65">© {new Date().getFullYear()} {site.company || site.name}</p>
    </footer>
  );
}
