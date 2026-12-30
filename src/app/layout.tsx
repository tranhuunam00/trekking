import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Trekk Shot | Tour trekking Tây Bắc", template: "%s | Trekk Shot" },
  description: site.description,
  openGraph: { siteName: site.name, locale: "vi_VN", type: "website", images: ["/hero.webp"] },
};
export const viewport: Viewport = { themeColor: "#12332d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-scroll-behavior="smooth">
      <body className="flex min-h-svh flex-col">
        <a href="#noi-dung" className="sr-only z-[60] rounded bg-sun px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Tới nội dung chính
        </a>
        <Header />
        <main id="noi-dung" className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
