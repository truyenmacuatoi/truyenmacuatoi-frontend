import type { Metadata } from "next";

export const SITE_NAME = "Truyện Ma Của Bạn";
export const SITE_DESCRIPTION =
  "Những câu chuyện ma có thật, được người đọc gửi về và biên tập cẩn trọng trước khi đăng.";

/** Public address of the site (NEXT_PUBLIC_SITE_URL), without a trailing slash. */
export function siteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  if (!url) {
    throw new Error("Thiếu biến môi trường NEXT_PUBLIC_SITE_URL (xem web/.env.example).");
  }
  return url.replace(/\/$/, "");
}

/** Absolute URL for a path on this site ("/truyen/abc" -> "https://.../truyen/abc"). */
export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

interface PageSeo {
  title: string;
  description?: string;
  /** Canonical path, e.g. "/quy-dinh". */
  path: string;
  type?: "website" | "article";
  /** Absolute or site-relative image; leave out to keep the site's default share image. */
  image?: string;
  publishedTime?: string;
  section?: string;
}

/**
 * Title, description, canonical link and Open Graph for a public page.
 * openGraph is rebuilt in full because a page's openGraph replaces the layout's one (shallow merge).
 */
export function pageMetadata({ title, description, path, type = "website", image, publishedTime, section }: PageSeo): Metadata {
  const desc = description ?? SITE_DESCRIPTION;
  const images = image ? [{ url: image, alt: title }] : undefined;
  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      siteName: SITE_NAME,
      locale: "vi_VN",
      url: path,
      title,
      description: desc,
      ...(type === "article"
        ? { type: "article" as const, publishedTime, section }
        : { type: "website" as const }),
      ...(images ? { images } : {}),
    },
    twitter: { card: "summary_large_image", title, description: desc, ...(images ? { images } : {}) },
  };
}

/** Pages with personal data or forms: kept out of search results. robots.txt also blocks them. */
export const PRIVATE_ROBOTS: Metadata["robots"] = { index: false, follow: false };

/** Paths search engines must not crawl (see app/robots.ts). */
export const PRIVATE_PATHS = [
  "/api/",
  "/truyen-cua-toi",
  "/but-danh",
  "/gui-truyen",
  "/dang-nhap",
  "/quen-mat-khau",
  "/xac-minh-email",
  "/tim-kiem",
];

/** JSON-LD script body, with "<" escaped so story text cannot close the script tag. */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Plain text, one line, at most `max` characters (for descriptions). */
export function clip(text: string | undefined, max = 160): string | undefined {
  if (!text) return undefined;
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`;
}
