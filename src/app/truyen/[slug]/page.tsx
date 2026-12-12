import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthorAvatar, TrustedBadge } from "@/components/AuthorAvatar";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { ReaderTools } from "@/components/ReaderTools";
import { ReportForm } from "@/components/ReportForm";
import { serverGet } from "@/lib/server-api";
import { authorOf, coverFor, formatDate } from "@/lib/format";
import type { PageResponse, StoryDetail, StorySummary } from "@/lib/types";

export const dynamic = "force-dynamic";

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = await serverGet<StoryDetail>(`/api/stories/${encodeURIComponent(slug)}`);
  return story ? { title: story.title, description: story.excerpt } : { title: "Không tìm thấy" };
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = await serverGet<StoryDetail>(`/api/stories/${encodeURIComponent(slug)}`);
  if (!story) {
    notFound();
  }
  const related = await serverGet<PageResponse<StorySummary>>(
    `/api/stories?category=${encodeURIComponent(story.category.slug)}&size=4`,
  );
  const author = authorOf(story);
  const more = (related?.items ?? []).filter((s) => s.id !== story.id).slice(0, 3);

  return (
    <article className="pb-section">
      <div className="max-w-3xl mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl">
        <Link
          href="/"
          className="inline-flex items-center gap-gutter-xs min-h-[44px] font-label text-label-md uppercase tracking-widest text-on-surface-variant hover:text-on-surface"
        >
          <ArrowLeft size={16} strokeWidth={1.5} /> Trang chủ
        </Link>

        <header className="pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-5 h-px bg-accent" />
            <Link
              href={`/?category=${story.category.slug}`}
              className="font-label text-label-md uppercase tracking-widest text-on-surface-variant hover:text-on-surface"
            >
              {story.category.name}
            </Link>
          </div>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-balance">{story.title}</h1>
          <div className="flex flex-wrap items-center gap-x-gutter-xs gap-y-1 font-label text-label-md text-on-surface-variant">
            {author.linkable ? (
              <Link
                href={`/u/${author.username}`}
                className="inline-flex items-center gap-gutter-xs text-on-surface/85 hover:text-on-surface hover:underline underline-offset-2"
              >
                <AuthorAvatar name={author.displayName} />
                <span>Kể bởi @{author.username}</span>
              </Link>
            ) : (
              <span className="inline-flex items-center gap-gutter-xs text-on-surface/85">
                <AuthorAvatar name={author.displayName} />
                <span>Kể bởi @{author.username}</span>
              </span>
            )}
            {author.trustedTeller && <TrustedBadge />}
            <span>· đăng ngày {formatDate(story.publishedAt)} · {story.readingMinutes} phút đọc</span>
          </div>
          {story.namesChanged && (
            <div>
              <PrivacyBadge />
            </div>
          )}
        </header>
      </div>

      <figure className="max-w-5xl mx-auto md:px-gutter-xl mb-section">
        <div className="relative aspect-[16/9] overflow-hidden bg-surface-container border-y md:border border-outline">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverFor(story.coverUrl, story.category.slug)}
            alt=""
            className="w-full h-full object-cover grayscale contrast-110 opacity-80"
          />
          <div className="film-grain absolute inset-0 pointer-events-none" />
        </div>
      </figure>

      <div className="max-w-[65ch] mx-auto px-page-margin">
        <ReaderTools minutes={story.readingMinutes}>
          <div dangerouslySetInnerHTML={{ __html: story.contentHtml }} />
        </ReaderTools>
        <ReportForm slug={story.slug} />
      </div>

      {more.length > 0 && (
        <section className="max-w-6xl mx-auto px-page-margin md:px-gutter-xl mt-section pt-section border-t border-outline">
          <h2 className="font-label text-label-md uppercase tracking-widest text-on-surface-variant mb-gutter-lg">
            Cùng thể loại {story.category.name}
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl">
            {more.map((s) => (
              <li key={s.id} className="border-b border-outline pb-gutter-md">
                <Link href={`/truyen/${s.slug}`} className="group block">
                  <h3 className="font-headline text-headline-sm group-hover:underline underline-offset-4">{s.title}</h3>
                  <p className="mt-gutter-xs font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
                    @{authorOf(s).username} · {s.readingMinutes} phút đọc
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
