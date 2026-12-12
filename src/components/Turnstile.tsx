"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/** Header the backend reads the Turnstile token from. */
export const TURNSTILE_HEADER = "X-Turnstile-Token";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** True when the anti-spam check is switched on for this site. */
export const turnstileEnabled = SITE_KEY !== "";

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadScript(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("turnstile"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export interface TurnstileHandle {
  /** Tokens work once: call after every submit so the next try gets a fresh one. */
  reset: () => void;
}

interface TurnstileProps {
  onToken: (token: string | null) => void;
  /** Shown when the check could not load (offline, blocked). */
  onError?: (message: string) => void;
}

/** Cloudflare Turnstile check, normally invisible. Renders nothing when NEXT_PUBLIC_TURNSTILE_SITE_KEY is empty. */
export const Turnstile = forwardRef<TurnstileHandle, TurnstileProps>(function Turnstile({ onToken, onError }, ref) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const callbacks = useRef({ onToken, onError });
  callbacks.current = { onToken, onError };

  useImperativeHandle(ref, () => ({
    reset: () => {
      callbacks.current.onToken(null);
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    if (!turnstileEnabled || !container.current) return;
    let cancelled = false;
    loadScript()
      .then((api) => {
        if (cancelled || !container.current) return;
        widgetId.current = api.render(container.current, {
          sitekey: SITE_KEY,
          theme: "dark",
          language: "vi",
          // Invisible for most readers: Cloudflare shows the box only when it really needs a click.
          appearance: "interaction-only",
          size: "flexible",
          callback: (token: string) => callbacks.current.onToken(token),
          "expired-callback": () => callbacks.current.onToken(null),
          "error-callback": () => {
            callbacks.current.onToken(null);
            callbacks.current.onError?.("Không tải được bước xác nhận chống spam. Vui lòng tải lại trang.");
          },
        });
      })
      .catch(() => callbacks.current.onError?.("Không tải được bước xác nhận chống spam. Vui lòng kiểm tra kết nối."));
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, []);

  if (!turnstileEnabled) return null;
  // No reserved space: the box only appears (full width of the form) when a challenge is needed.
  return <div ref={container} className="w-full empty:hidden [&_iframe]:!w-full" />;
});

/** Headers carrying the token, for api() calls. */
export function turnstileHeaders(token: string | null): HeadersInit {
  return token ? { [TURNSTILE_HEADER]: token } : {};
}
