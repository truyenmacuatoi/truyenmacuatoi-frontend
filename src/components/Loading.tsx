"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

type Tone = "primary" | "accent";

/** 2px sweep bar with "Đang tải..." under it, for content that is loading. */
export function Loader({
  label = "Đang tải...",
  tone = "primary",
  className = "",
}: {
  label?: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={`py-gutter-lg flex flex-col items-center gap-gutter-md ${className}`}>
      <div role="progressbar" aria-label={label} aria-valuetext={label} className="w-full max-w-[320px] h-[2px] bg-outline overflow-hidden relative">
        <div className={`loading-sweep-bar ${tone === "accent" ? "bg-accent" : "bg-primary"}`} />
      </div>
      <p className="font-body italic text-body-sm text-on-surface-variant">{label}</p>
    </div>
  );
}

/** Loader centred in the page, for loading.tsx and screens waiting on the session. */
export function PageLoader({ label, fullScreen = false }: { label?: string; fullScreen?: boolean }) {
  return (
    <div className={`${fullScreen ? "min-h-screen" : "min-h-[50vh]"} flex items-center justify-center px-page-margin`}>
      <Loader label={label} className="w-full" />
    </div>
  );
}

/** 1px hairline at the top edge of the window. */
export function HairlineBar({ tone = "primary" }: { tone?: Tone }) {
  return (
    <div className="w-full h-px bg-outline overflow-hidden relative">
      <div className={`loading-sweep-bar ${tone === "accent" ? "bg-accent" : "bg-primary"}`} />
    </div>
  );
}

function isInternalNavigation(event: MouseEvent): string | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return null;
  }
  const anchor = (event.target as Element | null)?.closest?.("a");
  if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return null;
  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#")) return null;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  const current = window.location.pathname + window.location.search;
  if (url.pathname + url.search === current) return null;
  return url.pathname + url.search;
}

function TopProgressInner({ tone }: { tone: Tone }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A route change has finished: hide the bar.
  useEffect(() => {
    setActive(false);
    if (timeout.current) clearTimeout(timeout.current);
  }, [pathname, searchParams]);

  useEffect(() => {
    const start = () => {
      setActive(true);
      if (timeout.current) clearTimeout(timeout.current);
      // Never leave the bar running if a navigation is cancelled.
      timeout.current = setTimeout(() => setActive(false), 15000);
    };
    const onClick = (event: MouseEvent) => {
      if (isInternalNavigation(event)) start();
    };
    const onRouteStart = () => start();
    document.addEventListener("click", onClick, true);
    window.addEventListener("route-progress-start", onRouteStart);
    window.addEventListener("popstate", onRouteStart);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("route-progress-start", onRouteStart);
      window.removeEventListener("popstate", onRouteStart);
    };
  }, []);

  return (
    <div className="top-progress fixed top-0 inset-x-0 z-[100] pointer-events-none" data-active={active} aria-hidden={!active}>
      {active && <HairlineBar tone={tone} />}
    </div>
  );
}

/** Hairline shown at the top of the window while moving between pages. */
export function TopProgress({ tone = "primary" }: { tone?: Tone }) {
  return (
    <Suspense fallback={null}>
      <TopProgressInner tone={tone} />
    </Suspense>
  );
}

/** Call before router.push/replace so the top hairline also shows for navigations made in code. */
export function startRouteProgress() {
  window.dispatchEvent(new Event("route-progress-start"));
}
