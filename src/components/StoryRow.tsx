"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import type { StorySummary } from "@/lib/types";
import { coverFor, senderOf, timeAgo } from "@/lib/format";
import { AudioBadge } from "./AudioBadge";
import { Highlight } from "./Highlight";

/** "Bạn đọc X gửi · 3 ngày trước". Plain text: readers have no public profile. */
export function AuthorLine({ story, showTime = true }: { story: StorySummary; showTime?: boolean }) {
  return (
    <p className="font-label text-[12px] leading-4 text-on-surface-variant min-h-5 flex items-center">
      <span>
        Bạn đọc <span className="text-on-surface/85">{senderOf(story)}</span> gửi
        {showTime && story.publishedAt && <> · {timeAgo(story.publishedAt)}</>}
      </span>
    </p>
  );
}

/** One dense row in the story list. Tapping it opens the quick view; the title still links to the story. */
export function StoryRow({
  story,
  onOpen,
  terms = [],
}: {
  story: StorySummary;
  onOpen: (story: StorySummary) => void;
  /** Search words to mark in the title and excerpt. */
  terms?: string[];
}) {
  const href = `/truyen/${story.slug}`;
  const open = (e: MouseEvent) => {
    // Keep new-tab clicks working as plain links.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onOpen(story);
  };

  return (
    <article onClick={open} className="group border-b border-outline cursor-pointer">
      <div className="py-gutter-md flex items-start justify-between gap-gutter-md">
        <div className="min-w-0 flex-1 flex flex-col gap-gutter-xs">
          <AuthorLine story={story} />
          <h2 className="font-headline text-on-surface text-[21px] md:text-[22px] leading-[1.25] font-semibold line-clamp-2 text-balance">
            <Link
              href={href}
              onClick={open}
              aria-haspopup="dialog"
              className="decoration-on-surface underline-offset-4 group-hover:underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-on-surface"
            >
              <Highlight text={story.title} terms={terms} />
            </Link>
          </h2>
          {story.excerpt && (
            <p className="font-body text-[14px] leading-[22px] text-on-surface-variant line-clamp-2 text-pretty">
              <Highlight text={story.excerpt} terms={terms} />
            </p>
          )}
          <p className="font-label text-[11px] leading-4 uppercase tracking-[1.5px] text-on-surface-variant flex flex-wrap items-center gap-x-gutter-xs gap-y-1">
            <span>
              {story.category.name} · {story.readingMinutes} phút đọc
            </span>
            {story.hasAudio && (
              <>
                <span aria-hidden="true">·</span>
                <AudioBadge />
              </>
            )}
          </p>
        </div>
        <div className="relative shrink-0 w-16 h-16 md:w-[72px] md:h-[72px] mt-gutter-lg rounded-[2px] overflow-hidden bg-surface-container-high">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverFor(story.coverUrl, story.category.slug)}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover grayscale contrast-110 brightness-70 transition-[filter] duration-500 group-hover:brightness-95"
          />
          <div className="film-grain absolute inset-0 pointer-events-none" />
        </div>
      </div>
    </article>
  );
}
