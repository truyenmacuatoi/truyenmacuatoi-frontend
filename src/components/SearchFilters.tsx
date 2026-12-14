"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import type { Category } from "@/lib/types";
import { HeadphonesIcon } from "./AudioBadge";

export interface Filters {
  q?: string;
  category?: string;
  audio?: boolean;
}

/** URL of the home page or the search page for a set of filters. Searching always goes to /tim-kiem. */
export function filtersHref(base: "/" | "/tim-kiem", f: Filters): string {
  const params = new URLSearchParams();
  const q = f.q?.trim();
  if (q) params.set("q", q);
  if (f.category) params.set("category", f.category);
  if (f.audio) params.set("audio", "1");
  const path = q ? "/tim-kiem" : base;
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

/** Big search box, category chips and the "Chỉ truyện có bản đọc" switch (home and search pages). */
export function SearchFilters({
  categories,
  current,
  base,
  autoFocus = false,
}: {
  categories: Category[];
  current: Filters;
  base: "/" | "/tim-kiem";
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(current.q ?? "");

  const go = (f: Filters) => router.push(filtersHref(base, f), { scroll: false });

  return (
    <section aria-label="Tìm kiếm và bộ lọc thể loại" className="flex flex-col gap-gutter-md">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(filtersHref("/tim-kiem", { ...current, q }));
        }}
        className="flex items-center bg-surface-container border border-outline rounded-sm pl-gutter-md pr-gutter-xs focus-within:border-on-surface"
      >
        <Search size={20} strokeWidth={1.5} className="shrink-0 text-on-surface-variant" aria-hidden="true" />
        <input
          type="search"
          name="q"
          value={q}
          autoFocus={autoFocus}
          maxLength={200}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Tìm truyện theo tựa đề hoặc nội dung"
          placeholder="Tìm truyện theo tựa đề hoặc nội dung…"
          className="min-h-[52px] w-full min-w-0 bg-transparent border-0 px-gutter-sm md:px-gutter-md font-body text-body-md md:text-body-lg text-on-surface placeholder:text-on-surface-variant outline-none"
        />
        <button
          type="submit"
          className="min-h-10 px-gutter-md md:px-gutter-lg rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase tracking-widest hover:opacity-90 transition-opacity shrink-0"
        >
          Tìm
        </button>
      </form>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-sm md:gap-gutter-md">
        <div role="group" aria-label="Lọc theo thể loại" className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar md:flex-wrap -mx-page-margin px-page-margin md:mx-0 md:px-0">
          {[{ slug: undefined as string | undefined, name: "Tất cả" }, ...categories].map((c) => {
            const active = (c.slug ?? null) === (current.category ?? null);
            return (
              <Link
                key={c.slug ?? "all"}
                href={filtersHref(base, { ...current, category: c.slug })}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={`min-h-[36px] shrink-0 inline-flex items-center px-gutter-md rounded-full border font-label text-label-sm uppercase tracking-widest transition-colors ${
                  active
                    ? "border-primary bg-surface-container-high text-on-surface"
                    : "border-outline text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {c.name}
              </Link>
            );
          })}
        </div>

        <label className="min-h-[36px] inline-flex items-center gap-gutter-sm cursor-pointer shrink-0 select-none">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={!!current.audio}
            onChange={(e) => go({ ...current, audio: e.target.checked })}
          />
          <span className="relative w-9 h-5 rounded-full bg-surface-container-high border border-outline peer-checked:bg-accent peer-checked:border-accent peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-on-surface transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-3.5 after:h-3.5 after:rounded-full after:bg-on-surface after:transition-transform peer-checked:after:translate-x-4" />
          <HeadphonesIcon className="w-4 h-4 text-on-surface-variant" />
          <span className="font-label text-label-md text-on-surface">Chỉ truyện có bản đọc</span>
        </label>
      </div>
    </section>
  );
}
