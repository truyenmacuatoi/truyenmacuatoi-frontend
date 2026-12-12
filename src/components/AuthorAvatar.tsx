/** Round avatar with the member's initial (members have no photos yet). */
export function AuthorAvatar({ name, size = 20 }: { name: string; size?: number }) {
  const initial = (name.trim().charAt(0) || "?").toUpperCase();
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.45)) }}
      className="shrink-0 rounded-full bg-surface-container-high border border-outline inline-flex items-center justify-center font-label text-on-surface leading-none"
    >
      {initial}
    </span>
  );
}

/** Small outlined "Người kể quen" badge. */
export function TrustedBadge() {
  return (
    <span className="inline-flex items-center px-1.5 py-px border border-outline rounded-sm font-label text-[10px] leading-[14px] uppercase tracking-wider text-on-surface-variant">
      Người kể quen
    </span>
  );
}
