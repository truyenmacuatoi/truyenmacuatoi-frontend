import type { Metadata } from "next";
import Link from "next/link";
import { SearchFilters } from "@/components/SearchFilters";
import { StoryList } from "@/components/StoryList";
import { searchTerms } from "@/components/Highlight";
import { serverGet } from "@/lib/server-api";
import type { Category, PageResponse, StorySummary } from "@/lib/types";

export const dynamic = "force-dynamic";

interface SearchProps {
  searchParams: Promise<{ q?: string; category?: string; audio?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: SearchProps): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Tìm “${q.trim()}”` : "Tìm truyện", robots: { index: false, follow: true } };
}

/** Search results (design: k_t_qu_t_m_ki_m): accents optional, filtered by category and "có bản đọc". */
export default async function SearchPage({ searchParams }: SearchProps) {
  const { q: rawQ, category, audio: audioParam, page: pageParam } = await searchParams;
  const q = (rawQ ?? "").trim().slice(0, 200);
  const audio = audioParam === "1" || audioParam === "true";
  const page = Math.max(1, Number(pageParam) || 1);

  const filter = new URLSearchParams();
  if (q) filter.set("q", q);
  if (category) filter.set("category", category);
  if (audio) filter.set("audio", "true");
  const query = new URLSearchParams(filter);
  query.set("page", String(page));

  const [categories, results] = await Promise.all([
    serverGet<Category[]>("/api/categories"),
    serverGet<PageResponse<StorySummary>>(`/api/stories?${query}`),
  ]);
  const items = results?.items ?? [];
  const total = results?.totalElements ?? 0;
  const terms = searchTerms(q);

  return (
    <div className="max-w-[1120px] mx-auto px-page-margin md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="pb-gutter-lg border-b border-outline">
        <SearchFilters categories={categories ?? []} current={{ q, category, audio }} base="/tim-kiem" autoFocus={!q} />
      </div>

      <div className="flex items-center gap-gutter-sm">
        <span className="w-5 h-px bg-accent" aria-hidden="true" />
        <h1 className="font-headline text-headline-md text-on-surface">
          {q ? `${total.toLocaleString("vi-VN")} kết quả cho ‘${q}’` : `${total.toLocaleString("vi-VN")} truyện`}
        </h1>
      </div>

      {items.length > 0 ? (
        <section aria-label="Danh sách kết quả tìm kiếm">
          <StoryList
            key={`${q}-${category ?? "all"}-${audio}-${page}`}
            initial={items}
            page={page}
            totalPages={results?.totalPages ?? 1}
            morePath={`/api/stories?${filter}`}
            terms={terms}
          />
        </section>
      ) : (
        <section className="py-section flex flex-col items-center gap-gutter-md text-center">
          <p className="font-headline text-headline-md text-on-surface-variant max-w-xl text-balance">
            Chưa tìm thấy truyện nào. Thử từ khóa khác hoặc gửi câu chuyện của bạn.
          </p>
          <Link
            href="/gui-truyen"
            className="min-h-[44px] px-gutter-xl rounded-sm bg-primary text-on-primary inline-flex items-center justify-center font-label text-label-md uppercase tracking-widest hover:opacity-90"
          >
            Gửi truyện
          </Link>
        </section>
      )}
    </div>
  );
}
