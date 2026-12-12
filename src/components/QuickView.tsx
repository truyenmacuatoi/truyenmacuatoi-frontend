"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, Share2, ShieldCheck, X } from "lucide-react";
import type { StorySummary } from "@/lib/types";
import { coverFor } from "@/lib/format";
import { AuthorLine } from "./StoryRow";

const CLOSE_DRAG_PX = 120;

/**
 * Quick look at a story: bottom sheet on phones, centered modal on larger screens.
 * Shows only list data, so it opens at once; the story page is prefetched meanwhile.
 */
export function QuickView({ story, onClose }: { story: StorySummary; onClose: () => void }) {
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dragStart = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);
  const [shared, setShared] = useState(false);
  const href = `/truyen/${story.slug}`;

  useEffect(() => {
    router.prefetch(href);
  }, [router, href]);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const onDragStart = (e: PointerEvent) => {
    if (window.matchMedia("(min-width: 768px)").matches) return;
    dragStart.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: PointerEvent) => {
    if (dragStart.current !== null) setDragY(Math.max(0, e.clientY - dragStart.current));
  };
  const onDragEnd = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (dragY > CLOSE_DRAG_PX) onClose();
    else setDragY(0);
  };

  const share = async () => {
    const url = new URL(href, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title: story.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // The reader closed the share sheet.
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center" role="presentation">
      <div className="absolute inset-0 bg-black/70 quickview-fade" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quickview-title"
        style={dragY ? { transform: `translateY(${dragY}px)`, transition: "none" } : undefined}
        className="quickview-panel relative w-full md:w-[560px] max-h-[75dvh] md:max-h-[85vh] overflow-y-auto overscroll-contain bg-surface-container border-t md:border border-outline rounded-t-md md:rounded-sm"
      >
        <div
          className="md:hidden flex justify-center pt-gutter-sm pb-gutter-xs touch-none cursor-grab"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <span className="w-10 h-1 rounded-full bg-outline" aria-hidden="true" />
        </div>
        <div className="px-page-margin md:px-gutter-xl pb-gutter-xl pt-gutter-sm md:pt-gutter-xl flex flex-col gap-gutter-md">
          <div
            className="flex items-start justify-between gap-gutter-md touch-none md:touch-auto"
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
          >
            <div className="flex items-center gap-gutter-md min-w-0">
              <div className="relative w-20 h-20 shrink-0 rounded-sm overflow-hidden bg-surface-container-high">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverFor(story.coverUrl, story.category.slug)}
                  alt=""
                  className="w-full h-full object-cover grayscale contrast-110"
                />
                <div className="film-grain absolute inset-0 pointer-events-none" />
              </div>
              <div className="min-w-0 flex flex-col gap-1">
                <AuthorLine story={story} showTime={false} />
                <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                  {story.category.name} · {story.readingMinutes} phút đọc
                </p>
              </div>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Đóng xem nhanh"
              className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>

          <h2 id="quickview-title" className="font-headline text-[28px] leading-[1.2] font-medium text-on-surface text-balance">
            {story.title}
          </h2>

          {story.namesChanged && (
            <p className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
              <ShieldCheck size={14} strokeWidth={1.5} aria-hidden="true" /> Đã đổi tên người &amp; địa điểm
            </p>
          )}

          {story.excerpt && (
            <p className="font-body text-[16px] leading-[1.65] text-on-surface-variant line-clamp-5 text-pretty">
              {story.excerpt}
            </p>
          )}

          <div className="flex items-stretch gap-gutter-sm pt-gutter-xs">
            <Link
              href={href}
              className="flex-1 min-h-[48px] px-gutter-lg inline-flex items-center justify-center bg-primary text-on-primary rounded-sm font-label text-label-md uppercase tracking-widest hover:opacity-90"
            >
              Đọc truyện
            </Link>
            <button
              type="button"
              onClick={share}
              aria-label={shared ? "Đã chép liên kết" : "Chia sẻ"}
              title={shared ? "Đã chép liên kết" : "Chia sẻ"}
              className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center border border-outline rounded-sm text-on-surface hover:border-on-surface"
            >
              {shared ? <Check size={18} strokeWidth={1.5} /> : <Share2 size={18} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
