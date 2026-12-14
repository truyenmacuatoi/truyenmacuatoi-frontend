"use client";

import { useEffect } from "react";

/** Seconds of the page being visible before a read is counted, so a quick bounce is not a read. */
const READ_AFTER_SECONDS = 15;

/**
 * Tells the site that this story was read, for the editors' statistics only: nothing is shown to readers.
 * The server counts one read per reader, story and day and ignores crawlers.
 */
export function ReadTracker({ slug }: { slug: string }) {
  useEffect(() => {
    let visibleMs = 0;
    let since = document.visibilityState === "visible" ? Date.now() : null;
    let sent = false;

    const send = () => {
      sent = true;
      fetch(`/api/stories/${encodeURIComponent(slug)}/read`, {
        method: "POST",
        credentials: "include",
        keepalive: true,
      }).catch(() => {
        /* statistics only */
      });
    };
    const tick = () => {
      if (sent) return;
      const now = Date.now();
      const total = visibleMs + (since === null ? 0 : now - since);
      if (total >= READ_AFTER_SECONDS * 1000) send();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        since = Date.now();
      } else if (since !== null) {
        visibleMs += Date.now() - since;
        since = null;
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    const timer = window.setInterval(tick, 1000);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(timer);
    };
  }, [slug]);

  return null;
}
