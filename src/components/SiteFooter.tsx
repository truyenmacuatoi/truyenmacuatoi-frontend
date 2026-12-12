import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { EntertainmentNote } from "@/components/EntertainmentNote";

export function SiteFooter() {
  const host = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/^https?:\/\//, "");
  return (
    <footer className="border-t border-outline mt-section">
      <div className="max-w-6xl mx-auto px-page-margin md:px-gutter-xl py-gutter-xl flex flex-col md:flex-row gap-gutter-md md:items-center md:justify-between">
        <div className="flex items-center gap-gutter-md">
          <LogoMark className="h-10 w-auto shrink-0 opacity-90" />
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md uppercase tracking-widest text-on-surface">Truyện Ma Của Bạn</span>
            <p className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
              {host ? `${host} · ` : ""}Lưu giữ những câu chuyện có thật
            </p>
            <EntertainmentNote className="max-w-md" />
          </div>
        </div>
        <nav className="flex flex-wrap gap-gutter-lg font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
          <Link href="/quy-dinh" className="hover:text-on-surface">
            Quy định cộng đồng
          </Link>
          <Link href="/chinh-sach-rieng-tu" className="hover:text-on-surface">
            Quyền riêng tư
          </Link>
          <Link href="/gui-truyen" className="hover:text-on-surface">
            Gửi câu chuyện
          </Link>
        </nav>
      </div>
    </footer>
  );
}
