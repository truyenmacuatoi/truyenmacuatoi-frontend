"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PenLine } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { formatDate } from "@/lib/format";
import type { MyStory, Quota, StoryStatus } from "@/lib/types";
import { FormAlert, PageTitle } from "@/components/ui";
import { Loader, PageLoader } from "@/components/Loading";

const STATUS: Record<StoryStatus, { label: string; className: string }> = {
  PENDING: { label: "Chờ duyệt", className: "border-outline text-on-surface-variant" },
  PUBLISHED: { label: "Đã đăng", className: "border-on-surface-variant text-on-surface" },
  REJECTED: { label: "Bị từ chối", className: "border-error/60 text-error" },
  HIDDEN: { label: "Đã gỡ", className: "border-error/60 text-error" },
};

export function MyStories() {
  const router = useRouter();
  const { user, loading } = useSession();
  const [stories, setStories] = useState<MyStory[] | null>(null);
  const [quota, setQuota] = useState<Quota | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/dang-nhap?next=/truyen-cua-toi");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api<MyStory[]>("/api/me/stories")
      .then((r) => setStories(r.data))
      .catch((e) => setError(e instanceof ApiError ? e.message : "Không tải được danh sách truyện."));
    api<Quota>("/api/me/quota").then((r) => setQuota(r.data)).catch(() => undefined);
  }, [user]);

  if (loading || !user) {
    return <PageLoader />;
  }

  return (
    <div className="max-w-3xl mx-auto px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-xl">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-gutter-md">
        <PageTitle
          eyebrow="Tài khoản"
          title="Truyện của tôi"
          lead={quota ? `Đang chờ duyệt ${quota.pending}/${quota.limit} truyện.` : undefined}
        />
        <Link
          href="/gui-truyen"
          className="self-start md:self-auto min-h-[48px] px-gutter-lg inline-flex items-center gap-gutter-xs bg-primary text-on-primary font-label text-label-md uppercase tracking-widest rounded-sm"
        >
          <PenLine size={16} strokeWidth={1.5} aria-hidden="true" /> Gửi truyện mới
        </Link>
      </div>

      <FormAlert message={error} />

      {stories === null && !error && <Loader label="Đang tải truyện của bạn..." />}

      {stories && stories.length === 0 && (
        <div className="border border-outline p-gutter-lg flex flex-col gap-gutter-sm">
          <p className="font-display text-headline-md">Bạn chưa gửi câu chuyện nào.</p>
          <p className="font-body text-body-md text-on-surface-variant">
            Có điều gì bạn từng gặp mà đến giờ vẫn chưa giải thích được? Hãy kể cho chúng tôi nghe.
          </p>
        </div>
      )}

      {stories && stories.length > 0 && (
        <ul className="flex flex-col divide-y divide-outline border-y border-outline">
          {stories.map((s) => {
            const status = STATUS[s.status];
            return (
              <li key={s.id} className="py-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center gap-gutter-sm font-label text-label-sm uppercase tracking-widest">
                  <span className={`px-gutter-sm py-1 border rounded-sm ${status.className}`}>{status.label}</span>
                  <span className="text-on-surface-variant">{s.category.name}</span>
                  <span className="text-on-surface-variant">Gửi {formatDate(s.createdAt)}</span>
                  {s.imageCount > 0 && <span className="text-on-surface-variant">{s.imageCount} ảnh</span>}
                </div>
                {s.status === "PUBLISHED" ? (
                  <Link href={`/truyen/${s.slug}`} className="font-display text-headline-md hover:underline underline-offset-4">
                    {s.title}
                  </Link>
                ) : (
                  <p className="font-display text-headline-md">{s.title}</p>
                )}
                {s.status === "PUBLISHED" && s.publishedAt && (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Đăng ngày {formatDate(s.publishedAt)}. Tên người và địa điểm đã được đổi trước khi đăng.
                  </p>
                )}
                {s.status === "PENDING" && (
                  <p className="font-body text-body-sm text-on-surface-variant">Ban biên tập đang đọc và chỉnh sửa câu chuyện này.</p>
                )}
                {s.status === "HIDDEN" && (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Bài đã được gỡ khỏi trang sau khi ban biên tập xem xét báo cáo của bạn đọc.
                  </p>
                )}
                {s.status === "REJECTED" && (
                  <p className="font-body text-body-sm text-error">
                    Lý do: {s.rejectReason || "Ban biên tập không nêu lý do."}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
