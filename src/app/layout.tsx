import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Lora } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SessionProvider } from "@/lib/session";
import { TopProgress } from "@/components/Loading";
import { PenNameGate } from "@/components/PenNameGate";
import "./globals.css";

// Self-hosted at build time by next/font (no Google Fonts request from the reader's browser).
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  fallback: ["Georgia", "serif"],
});
const lora = Lora({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  fallback: ["Georgia", "serif"],
});
const inter = Inter({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  variable: "--font-inter",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: {
    default: "Truyện Ma Của Bạn",
    template: "%s — Truyện Ma Của Bạn",
  },
  description: "Những câu chuyện ma có thật, được người đọc gửi về và biên tập cẩn trọng trước khi đăng.",
  applicationName: "Truyện Ma Của Bạn",
  openGraph: { siteName: "Truyện Ma Của Bạn", locale: "vi_VN", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b0b0c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${cormorant.variable} ${lora.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col">
        <TopProgress />
        <SessionProvider>
          <PenNameGate />
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </SessionProvider>
      </body>
    </html>
  );
}
