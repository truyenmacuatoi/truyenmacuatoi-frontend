import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowLeft } from "lucide-react";
import { HeadphonesIcon } from "@/components/AudioBadge";
import { EntertainmentNote } from "@/components/EntertainmentNote";
import { youtubeEmbedUrl } from "@/lib/youtube";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { ReaderTools } from "@/components/ReaderTools";
import { ReadTracker } from "@/components/ReadTracker";
import { ReportForm } from "@/components/ReportForm";
import { serverGet } from "@/lib/server-api";
import { coverFor, formatDate, senderOf } from "@/lib/format";
import { SITE_NAME, absoluteUrl, clip, jsonLd, pageMetadata } from "@/lib/seo";
import type { PageResponse, StoryDetail, StorySummary } from "@/lib/types";

export const dynamic = "force-dynamic";

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

// One backend call per request, shared by generateMetadata and the page.
const getStory = cache((slug: string) => serverGet<StoryDetail>(`/api/stories/${encodeURIComponent(slug)}`));

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) {
    return { title: "Không tìm thấy", robots: { index: false } };
  }
  return pageMetadata({
    title: story.title,
    description: clip(story.excerpt),
    path: `/truyen/${story.slug}`,
    type: "article",
    // Category drawings are SVG, which share previews do not show: keep the site's default image then.
    image: story.coverUrl,
    publishedTime: story.publishedAt,
    section: story.category.name,
  });
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) {
    notFound();
  }
  const related = await serverGet<PageResponse<StorySummary>>(
    `/api/stories?category=${encodeURIComponent(story.category.slug)}&size=4`,
  );
  const more = (related?.items ?? []).filter((s) => s.id !== story.id).slice(0, 3);

  const url = absoluteUrl(`/truyen/${story.slug}`);
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: story.title,
      description: clip(story.excerpt),
      url,
      mainEntityOfPage: url,
      inLanguage: "vi",
      articleSection: story.category.name,
      datePublished: story.publishedAt,
      image: story.coverUrl ? [absoluteUrl(story.coverUrl)] : [absoluteUrl("/opengraph-image.png")],
      author: { "@type": "Person", name: senderOf(story) },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: absoluteUrl("/"),
        logo: { "@type": "ImageObject", url: absoluteUrl("/brand/icon-512.png") },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: absoluteUrl("/") },
        {
          "@type": "ListItem",
          position: 2,
          name: story.category.name,
          item: absoluteUrl(`/?category=${encodeURIComponent(story.category.slug)}`),
        },
        { "@type": "ListItem", position: 3, name: story.title, item: url },
      ],
    },
  ];

  return (
    <article className="pb-section">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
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
            <span>
              Bạn đọc <span className="text-on-surface/85">{senderOf(story)}</span> gửi
            </span>
            <span>· đăng ngày {formatDate(story.publishedAt)} · {story.readingMinutes} phút đọc</span>
          </div>
          <EntertainmentNote />
          {story.namesChanged && (
            <div>
              <PrivacyBadge />
            </div>
          )}
        </header>
      </div>

      {story.youtubeVideoId ? (
        <section aria-label="Bản đọc trên kênh YouTube của trang" className="max-w-[780px] mx-auto md:px-gutter-xl mb-section">
          <figure className="bg-surface-container border-y md:border border-outline md:rounded-sm overflow-hidden">
            <div className="relative aspect-video w-full bg-surface">
              <iframe
                className="absolute inset-0 w-full h-full"
                src={youtubeEmbedUrl(story.youtubeVideoId)}
                title={`Bản đọc: ${story.title}`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
            <figcaption className="px-gutter-md py-gutter-sm border-t border-outline flex items-center gap-gutter-xs font-body italic text-[13px] text-on-surface-variant">
              <HeadphonesIcon className="w-4 h-4 text-on-surface" />
              <span>Bản đọc trên kênh YouTube của trang</span>
            </figcaption>
          </figure>
        </section>
      ) : (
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
      )}

      <div className="max-w-[65ch] mx-auto px-page-margin">
        <ReaderTools minutes={story.readingMinutes}>
          <div dangerouslySetInnerHTML={{ __html: story.contentHtml }} />
        </ReaderTools>
        <ReportForm slug={story.slug} />
        <ReadTracker slug={story.slug} />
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
                    Bạn đọc {senderOf(s)} gửi · {s.readingMinutes} phút đọc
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
