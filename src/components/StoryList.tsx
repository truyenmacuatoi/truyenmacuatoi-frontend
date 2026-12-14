"use client";

import { useCallback, useState } from "react";
import type { PageResponse, StorySummary } from "@/lib/types";
import { api } from "@/lib/api";
import { Loader } from "./Loading";
import { QuickView } from "./QuickView";
import { StoryRow } from "./StoryRow";

interface StoryListProps {
  initial: StorySummary[];
  /** Pages already shown, and how many there are in total. */
  page: number;
  totalPages: number;
  /** API path for the next pages, without the page number, e.g. "/api/stories?category=nha-co". */
  morePath: string;
  /** Stories already shown elsewhere (the featured one), left out of later pages. */
  excludeIds?: string[];
  /** Search words to mark in titles and excerpts. */
  terms?: string[];
}

/** Dense one/two-column story list with a quick view and "Xem thêm truyện". */
export function StoryList({ initial, page, totalPages, morePath, excludeIds = [], terms = [] }: StoryListProps) {
  const [items, setItems] = useState(initial);
  const [loadedPage, setLoadedPage] = useState(page);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<StorySummary | null>(null);
  const close = useCallback(() => setSelected(null), []);

  const loadMore = async () => {
    setLoading(true);
    setError(null);
    try {
      const separator = morePath.includes("?") ? "&" : "?";
      const { data } = await api<PageResponse<StorySummary>>(`${morePath}${separator}page=${loadedPage + 1}`);
      setItems((current) => {
        const seen = new Set([...current.map((s) => s.id), ...excludeIds]);
        return [...current, ...data.items.filter((s) => !seen.has(s.id))];
      });
      setLoadedPage(loadedPage + 1);
    } catch {
      setError("Chưa tải thêm được truyện. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-gutter-xl">
        {items.map((story) => (
          <StoryRow key={story.id} story={story} onOpen={setSelected} terms={terms} />
        ))}
      </div>

      {loadedPage < totalPages && (
        <div className="mt-gutter-xl flex flex-col items-center gap-gutter-sm">
          {loading ? (
            <Loader label="Đang tải thêm truyện..." className="w-56" />
          ) : (
            <button
              type="button"
              onClick={loadMore}
              className="min-h-[44px] px-gutter-xl bg-transparent border border-outline text-on-surface rounded-sm font-label text-label-md uppercase tracking-widest transition-colors hover:border-on-surface"
            >
              Xem thêm truyện
            </button>
          )}
          {error && (
            <p role="alert" className="font-label text-label-sm text-error">
              {error}
            </p>
          )}
        </div>
      )}

      {selected && <QuickView story={selected} onClose={close} />}
    </>
  );
}
