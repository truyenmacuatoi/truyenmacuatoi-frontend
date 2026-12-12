/** Door-and-candle mark of Truyện Ma Của Bạn (public/brand/logo-mark.svg, transparent background). */
export function LogoMark({ className = "h-8 w-auto", title }: { className?: string; title?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/logo-mark.svg" alt={title ?? ""} aria-hidden={title ? undefined : true} className={className} width={224} height={300} />
  );
}
