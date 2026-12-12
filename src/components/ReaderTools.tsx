"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

const SIZES = { S: "16px", M: "18px", L: "20px" } as const;
const LEADINGS = ["1.6", "1.8", "2.0"] as const;
const STORAGE_KEY = "reader-display";

/**
 * Wraps the story body: reading progress bar, minutes left, and the "Aa" panel for text size / line height.
 */
export function ReaderTools({ minutes, children }: { minutes: number; children: React.ReactNode }) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [size, setSize] = useState<keyof typeof SIZES>("M");
  const [leading, setLeading] = useState<(typeof LEADINGS)[number]>("1.8");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved?.size in SIZES) setSize(saved.size);
      if (LEADINGS.includes(saved?.leading)) setLeading(saved.leading);
    } catch {
      /* keep defaults */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ size, leading }));
  }, [size, leading]);

  useEffect(() => {
    const update = () => {
      const el = bodyRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const read = Math.min(Math.max(-rect.top + window.innerHeight * 0.4, 0), Math.max(total, 1));
      setProgress(Math.round((read / Math.max(total, 1)) * 100));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const left = Math.max(0, Math.ceil(minutes * (1 - progress / 100)));

  return (
    <>
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent" aria-hidden="true">
        <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>

      <div
        ref={bodyRef}
        className="story-prose"
        style={{ "--reader-size": SIZES[size], "--reader-leading": leading } as React.CSSProperties}
      >
        {children}
      </div>

      <div className="fixed bottom-gutter-md right-gutter-md z-40 flex items-center gap-gutter-sm">
        <span className="hidden sm:inline-flex min-h-[40px] items-center px-gutter-md bg-surface-container border border-outline font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
          {progress}% · còn {left} phút
        </span>
        <button
          type="button"
          aria-label="Hiển thị chữ"
          aria-expanded={panelOpen}
          onClick={() => setPanelOpen((v) => !v)}
          className="min-w-[44px] min-h-[44px] bg-surface-container border border-outline font-headline text-headline-sm hover:border-on-surface"
        >
          Aa
        </button>
      </div>

      {panelOpen && (
        <div
          role="dialog"
          aria-label="Hiển thị chữ"
          className="fixed bottom-20 right-gutter-md z-40 w-64 bg-surface-container border border-outline p-gutter-md flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md uppercase tracking-widest">Hiển thị chữ</span>
            <button type="button" aria-label="Đóng" onClick={() => setPanelOpen(false)}>
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">Cỡ chữ</span>
            <div className="grid grid-cols-3 border border-outline">
              {(Object.keys(SIZES) as (keyof typeof SIZES)[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={size === key}
                  onClick={() => setSize(key)}
                  className={`min-h-[40px] font-label text-label-md ${size === key ? "bg-primary text-on-primary" : "hover:bg-surface-container-high"}`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">Giãn dòng</span>
            <div className="grid grid-cols-3 border border-outline">
              {LEADINGS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={leading === value}
                  onClick={() => setLeading(value)}
                  className={`min-h-[40px] font-label text-label-md ${leading === value ? "bg-primary text-on-primary" : "hover:bg-surface-container-high"}`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
