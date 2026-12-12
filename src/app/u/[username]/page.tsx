import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthorAvatar, TrustedBadge } from "@/components/AuthorAvatar";
import { StoryList } from "@/components/StoryList";
import { serverGet } from "@/lib/server-api";
import { formatMonthYear, formatNumber } from "@/lib/format";
import type { AuthorProfile, PageResponse, StorySummary } from "@/lib/types";

export const dynamic = "force-dynamic";

interface AuthorPageProps {
  params: Promise<{ username: string }>;
}

const profilePath = (username: string) => `/api/authors/${encodeURIComponent(username)}`;

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await serverGet<AuthorProfile>(profilePath(username));
  return profile
    ? { title: `Truyện của @${profile.username}`, description: `Những câu chuyện @${profile.username} đã kể.` }
    : { title: "Không tìm thấy người kể" };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { username } = await params;
  const [profile, stories] = await Promise.all([
    serverGet<AuthorProfile>(profilePath(username)),
    serverGet<PageResponse<StorySummary>>(`${profilePath(username)}/stories`),
  ]);
  if (!profile) {
    notFound();
  }
  const items = stories?.items ?? [];

  return (
    <div className="max-w-[1120px] mx-auto px-page-margin md:px-gutter-xl pt-gutter-lg pb-section">
      <Link
        href="/"
        className="inline-flex items-center gap-gutter-xs min-h-[44px] font-label text-label-md uppercase tracking-widest text-on-surface-variant hover:text-on-surface"
      >
        <ArrowLeft size={16} strokeWidth={1.5} /> Trang chủ
      </Link>

      <header className="pt-gutter-lg pb-gutter-xl border-b border-outline flex items-start gap-gutter-md md:gap-gutter-lg">
        <AuthorAvatar name={profile.displayName || profile.username} size={64} />
        <div className="min-w-0 flex flex-col gap-gutter-xs">
          <p className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">Truyện của</p>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface break-all">
              @{profile.username}
            </h1>
            {profile.trustedTeller && <TrustedBadge />}
          </div>
          <p className="font-label text-label-sm uppercase tracking-[1.5px] text-on-surface-variant">
            Tham gia từ {formatMonthYear(profile.joinedAt)} · {formatNumber(profile.publishedCount)} truyện đã đăng
          </p>
        </div>
      </header>

      <section aria-label={`Truyện của @${profile.username}`} className="pt-gutter-sm">
        {items.length > 0 ? (
          <StoryList
            initial={items}
            page={1}
            totalPages={stories?.totalPages ?? 1}
            morePath={`${profilePath(profile.username)}/stories`}
          />
        ) : (
          <div className="py-section text-center flex flex-col items-center gap-gutter-md">
            <p className="font-headline text-headline-md text-on-surface-variant">@{profile.username} chưa có truyện nào được đăng</p>
            <Link
              href="/"
              className="min-h-[44px] px-gutter-xl inline-flex items-center border border-outline rounded-sm font-label text-label-md uppercase tracking-widest hover:border-on-surface"
            >
              Đọc truyện khác
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
