import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-page-margin py-section text-center flex flex-col items-center gap-gutter-md">
      <p className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">404</p>
      <h1 className="font-display text-display-lg-mobile">Không tìm thấy trang này</h1>
      <p className="font-body text-body-md text-on-surface-variant">Câu chuyện có thể đã được gỡ hoặc đường dẫn không đúng.</p>
      <Link href="/" className="font-label text-label-md uppercase tracking-widest underline underline-offset-4">
        Về trang chủ
      </Link>
    </div>
  );
}
