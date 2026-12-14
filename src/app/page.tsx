import type { Metadata } from "next";
import Link from "next/link";
import { SearchFilters } from "@/components/SearchFilters";
import { StoryList } from "@/components/StoryList";
import { serverGet } from "@/lib/server-api";
import { coverFor, senderOf, twoDigits } from "@/lib/format";
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";
import type { Category, PageResponse, StorySummary } from "@/lib/types";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: Promise<{ category?: string; page?: string; audio?: string }>;
}

/**
 * Home and category pages (/?category=slug) are indexed; the "có bản đọc" filter and later pages
 * point their canonical back to the plain home or category page.
 */
export async function generateMetadata({ searchParams }: HomeProps): Promise<Metadata> {
  const { category } = await searchParams;
  if (!category) {
    return { ...pageMetadata({ title: SITE_NAME, path: "/" }), title: { absolute: SITE_NAME } };
  }
  const categories = await serverGet<Category[]>("/api/categories").catch(() => null);
  const current = categories?.find((c) => c.slug === category);
  if (!current) {
    return { title: SITE_NAME, alternates: { canonical: "/" }, robots: { index: false } };
  }
  return pageMetadata({
    title: `Truyện ma ${current.name.toLocaleLowerCase("vi-VN")}`,
    description: current.description
      ? `${current.description}. Truyện ma có thật do bạn đọc gửi về, mục ${current.name}.`
      : `Truyện ma có thật do bạn đọc gửi về, mục ${current.name}.`,
    path: `/?category=${encodeURIComponent(current.slug)}`,
  });
}

export default async function HomePage({ searchParams }: HomeProps) {
  const { category, page: pageParam, audio: audioParam } = await searchParams;
  const audio = audioParam === "1" || audioParam === "true";
  const page = Math.max(1, Number(pageParam) || 1);
  const filter = new URLSearchParams();
  if (category) filter.set("category", category);
  if (audio) filter.set("audio", "true");
  const query = new URLSearchParams(filter);
  query.set("page", String(page));

  const [categories, stories] = await Promise.all([
    serverGet<Category[]>("/api/categories"),
    serverGet<PageResponse<StorySummary>>(`/api/stories?${query}`),
  ]);
  const items = stories?.items ?? [];
  const showHero = !category && !audio && page === 1 && items.length > 0;
  const hero = showHero ? items[0] : null;
  const list = showHero ? items.slice(1) : items;
  const heroIndex = hero ? (categories ?? []).findIndex((c) => c.slug === hero.category.slug) + 1 : 0;
  const morePath = filter.size > 0 ? `/api/stories?${filter}` : "/api/stories";

  return (
    <>
      {!category && !audio && page === 1 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd([
            {
              // Site name and logo Google may show next to search results.
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE_NAME,
              url: absoluteUrl("/"),
              logo: absoluteUrl("/brand/icon-512.png"),
            },
            {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: absoluteUrl("/"),
            description: SITE_DESCRIPTION,
            inLanguage: "vi",
            potentialAction: {
              "@type": "SearchAction",
              target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl("/tim-kiem")}?q={search_term_string}` },
              "query-input": "required name=search_term_string",
            },
            },
          ])}
        />
      )}
      {hero && (
        <section aria-label="Truyện nổi bật" className="relative w-full border-b border-outline overflow-hidden">
          <Link
            href={`/truyen/${hero.slug}`}
            className="group relative h-[52vh] min-h-[360px] max-h-[60vh] md:h-auto md:min-h-[400px] md:max-h-[440px] flex items-end"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverFor(hero.coverUrl, hero.category.slug)}
              alt=""
              className="absolute inset-0 w-full h-full object-cover grayscale contrast-110 opacity-75 transition-opacity duration-500 group-hover:opacity-90"
            />
            <div className="film-grain absolute inset-0 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/70 to-surface/20" />
            <div className="relative z-10 w-full max-w-[1120px] mx-auto px-page-margin md:px-gutter-xl py-gutter-lg md:py-gutter-xl">
              <div className="max-w-2xl flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-5 h-px bg-accent" />
                  <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
                    {twoDigits(heroIndex || 1)} — {hero.category.name} · Mới nhất
                  </span>
                </div>
                <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-on-surface text-balance decoration-on-surface underline-offset-8 group-hover:underline">
                  {hero.title}
                </h1>
                {hero.excerpt && (
                  <p className="font-body text-body-sm md:text-body-md text-on-surface-variant line-clamp-2 text-pretty max-w-prose">
                    {hero.excerpt}
                  </p>
                )}
                <div className="flex items-center gap-gutter-xs pt-gutter-xs">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Bạn đọc {senderOf(hero)} gửi · {hero.readingMinutes} phút đọc
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      <div className="sticky top-20 z-30 border-b border-outline bg-surface">
        <div className="max-w-[1120px] mx-auto px-page-margin md:px-gutter-xl py-gutter-md">
          <SearchFilters categories={categories ?? []} current={{ category, audio }} base="/" />
        </div>
      </div>

      <section aria-label="Danh sách truyện" className="max-w-[1120px] mx-auto px-page-margin md:px-gutter-xl py-gutter-md md:py-gutter-xl">
        {list.length > 0 ? (
          <StoryList
            key={`${category ?? "all"}-${audio}-${page}`}
            initial={list}
            page={page}
            totalPages={stories?.totalPages ?? 1}
            morePath={morePath}
            excludeIds={hero ? [hero.id] : []}
          />
        ) : (
          !hero && (
            <div className="py-section text-center flex flex-col items-center gap-gutter-md">
              <p className="font-headline text-headline-md text-on-surface-variant">
                {audio ? "Chưa có truyện nào có bản đọc trong mục này" : "Chưa có câu chuyện nào trong mục này"}
              </p>
              <Link
                href="/"
                className="min-h-[44px] px-gutter-xl inline-flex items-center border border-outline rounded-sm font-label text-label-md uppercase tracking-widest hover:border-on-surface"
              >
                Xem tất cả truyện
              </Link>
            </div>
          )
        )}
      </section>

      <section className="border-t border-outline">
        <div className="max-w-[1120px] mx-auto px-page-margin md:px-gutter-xl py-section flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-lg">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-balance max-w-xl">
            Bạn từng trải qua điều gì không thể giải thích?
          </h2>
          <Link
            href="/gui-truyen"
            className="min-h-[48px] px-gutter-xl inline-flex items-center justify-center bg-primary text-on-primary font-label text-label-md uppercase tracking-widest rounded-sm hover:opacity-90"
          >
            Gửi câu chuyện của bạn
          </Link>
        </div>
      </section>
    </>
  );
}
