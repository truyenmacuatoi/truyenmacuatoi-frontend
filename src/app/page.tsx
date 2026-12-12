import Link from "next/link";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { StoryList } from "@/components/StoryList";
import { serverGet } from "@/lib/server-api";
import { authorOf, coverFor, twoDigits } from "@/lib/format";
import type { Category, PageResponse, StorySummary } from "@/lib/types";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export default async function HomePage({ searchParams }: HomeProps) {
  const { category, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const query = new URLSearchParams({ page: String(page) });
  if (category) query.set("category", category);

  const [categories, stories] = await Promise.all([
    serverGet<Category[]>("/api/categories"),
    serverGet<PageResponse<StorySummary>>(`/api/stories?${query}`),
  ]);
  const items = stories?.items ?? [];
  const showHero = !category && page === 1 && items.length > 0;
  const hero = showHero ? items[0] : null;
  const list = showHero ? items.slice(1) : items;
  const heroIndex = hero ? (categories ?? []).findIndex((c) => c.slug === hero.category.slug) + 1 : 0;
  const morePath = category ? `/api/stories?category=${encodeURIComponent(category)}` : "/api/stories";

  const filterHref = (slug?: string) => (slug ? `/?category=${slug}` : "/");

  return (
    <>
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
                  <AuthorAvatar name={authorOf(hero).displayName} />
                  <span className="font-label text-label-md text-on-surface-variant">
                    Kể bởi @{authorOf(hero).username} · {hero.readingMinutes} phút đọc
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      <section aria-label="Bộ lọc thể loại" className="sticky top-20 z-30 border-b border-outline bg-surface">
        <div className="relative max-w-[1120px] mx-auto px-page-margin md:px-gutter-xl">
          <nav aria-label="Lọc theo thể loại" className="flex items-center gap-gutter-xl overflow-x-auto no-scrollbar pr-gutter-xl md:pr-0">
            {[{ slug: undefined, name: "Mới nhất" }, ...(categories ?? [])].map((c) => {
              const active = (c.slug ?? null) === (category ?? null);
              return (
                <Link
                  key={c.slug ?? "all"}
                  href={filterHref(c.slug)}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={`min-h-[44px] shrink-0 py-gutter-sm border-b-2 font-label text-label-md uppercase tracking-widest transition-colors ${
                    active
                      ? "border-primary text-on-surface"
                      : "border-transparent text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
          </nav>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-surface via-surface/80 to-transparent md:hidden" />
        </div>
      </section>

      <section aria-label="Danh sách truyện" className="max-w-[1120px] mx-auto px-page-margin md:px-gutter-xl py-gutter-md md:py-gutter-xl">
        {list.length > 0 ? (
          <StoryList
            key={`${category ?? "all"}-${page}`}
            initial={list}
            page={page}
            totalPages={stories?.totalPages ?? 1}
            morePath={morePath}
            excludeIds={hero ? [hero.id] : []}
          />
        ) : (
          !hero && (
            <div className="py-section text-center flex flex-col items-center gap-gutter-md">
              <p className="font-headline text-headline-md text-on-surface-variant">Chưa có câu chuyện nào trong mục này</p>
              <Link
                href="/"
                className="min-h-[44px] px-gutter-xl inline-flex items-center border border-outline rounded-sm font-label text-label-md uppercase tracking-widest hover:border-on-surface"
              >
                Quay lại Mới nhất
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
