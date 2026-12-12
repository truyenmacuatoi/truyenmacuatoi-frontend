/** Shown on every story and in the footer: stories are readers' tales told for entertainment. */
export const ENTERTAINMENT_NOTE = "Truyện do bạn đọc gửi, mang tính giải trí. Không khuyến khích tin theo hay thực hành mê tín.";

export function EntertainmentNote({ className = "" }: { className?: string }) {
  return <p className={`font-body text-body-sm italic text-on-surface-variant ${className}`}>{ENTERTAINMENT_NOTE}</p>;
}
