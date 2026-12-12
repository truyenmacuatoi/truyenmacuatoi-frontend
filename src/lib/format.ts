import type { StoryAuthor } from "./types";

// Time zone used to show dates (NEXT_PUBLIC_TIME_ZONE in .env); the viewer's own zone when unset.
const TIME_ZONE = process.env.NEXT_PUBLIC_TIME_ZONE || undefined;

/** "12 thg 11, 2026", as in the design. */
export function formatDate(iso?: string | null): string {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "numeric",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("day")} thg ${get("month")}, ${get("year")}`;
}

/** "10 thg 12" for compact card metadata. */
export function formatShortDate(iso?: string | null): string {
  return formatDate(iso).replace(/, \d{4}$/, "");
}

export function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

/** Local placeholder cover when a story has no image of its own. */
export function coverFor(coverUrl: string | undefined, categorySlug: string): string {
  return coverUrl || `/covers/${categorySlug}.svg`;
}

/** "3 ngày trước", "1 tuần trước", "2 tháng trước" for story lists. */
export function timeAgo(iso?: string | null, now: number = Date.now()): string {
  if (!iso) return "";
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ngày trước`;
  if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
  if (days < 365) return `${Math.floor(days / 30)} tháng trước`;
  return `${Math.floor(days / 365)} năm trước`;
}

/** "tháng 4, 2025" for "Tham gia từ ...". */
export function formatMonthYear(iso?: string | null): string {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("vi-VN", { month: "numeric", year: "numeric", timeZone: TIME_ZONE }).formatToParts(
    new Date(iso),
  );
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `tháng ${get("month")}, ${get("year")}`;
}

/** "1.234" with Vietnamese grouping. */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(value);
}

/** The story's author, tolerating a backend that has not been restarted yet and still sends only authorName. */
export function authorOf(story: { author?: StoryAuthor; authorName?: string }): StoryAuthor & { linkable: boolean } {
  if (story.author?.username) return { ...story.author, linkable: true };
  const name = story.author?.displayName || story.authorName || "ẩn danh";
  return { username: name, displayName: name, trustedTeller: false, linkable: false };
}
