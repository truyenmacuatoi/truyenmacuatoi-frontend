import type { MetadataRoute } from "next";
import { serverGet } from "@/lib/server-api";
import { absoluteUrl } from "@/lib/seo";
import type { Category, PageResponse, StorySummary } from "@/lib/types";

// Built on each request so newly published stories show up without a redeploy.
export const dynamic = "force-dynamic";

/** Stories per API call; the backend caps it at STORY_MAX_PAGE_SIZE. */
const BATCH = 100;
/** Safety stop: 500 calls is far more stories than the site will hold for a long time. */
const MAX_CALLS = 500;

async function publishedStories(): Promise<StorySummary[]> {
  const all: StorySummary[] = [];
  for (let page = 1; page <= MAX_CALLS; page++) {
    const batch = await serverGet<PageResponse<StorySummary>>(`/api/stories?page=${page}&size=${BATCH}`);
    if (!batch || batch.items.length === 0) break;
    all.push(...batch.items);
    if (page >= batch.totalPages) break;
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // If the backend is down, still serve the pages that need no data.
  const [stories, categories] = await Promise.all([
    publishedStories().catch(() => [] as StorySummary[]),
    serverGet<Category[]>("/api/categories").catch(() => null),
  ]);

  const latest = stories.reduce<string | undefined>(
    (max, s) => (s.publishedAt && (!max || s.publishedAt > max) ? s.publishedAt : max),
    undefined,
  );

  return [
    { url: absoluteUrl("/"), lastModified: latest, changeFrequency: "daily", priority: 1 },
    ...(categories ?? []).map((c) => ({
      url: absoluteUrl(`/?category=${encodeURIComponent(c.slug)}`),
      lastModified: stories.filter((s) => s.category.slug === c.slug).map((s) => s.publishedAt).sort().pop(),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...stories.map((s) => ({
      url: absoluteUrl(`/truyen/${encodeURIComponent(s.slug)}`),
      lastModified: s.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: absoluteUrl("/quy-dinh"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/chinh-sach-rieng-tu"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
