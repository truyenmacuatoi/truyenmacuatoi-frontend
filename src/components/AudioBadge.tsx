/** Headphones mark used for stories the site has read aloud on YouTube. */
export function HeadphonesIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={`${className} shrink-0`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="13" width="3.5" height="6" rx="1" />
      <rect x="17.5" y="13" width="3.5" height="6" rx="1" />
    </svg>
  );
}

/** Small "Có bản đọc" label on story cards. */
export function AudioBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-outline rounded-sm normal-case tracking-normal text-on-surface">
      <HeadphonesIcon />
      <span>Có bản đọc</span>
    </span>
  );
}
