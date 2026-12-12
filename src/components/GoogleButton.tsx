"use client";

import { useEffect, useRef, useState } from "react";
import { api, ApiError, postJson } from "@/lib/api";
import type { AuthConfig, User } from "@/lib/types";

const GIS_SCRIPT = "https://accounts.google.com/gsi/client";

interface GoogleId {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (r: { credential: string }) => void }) => void;
      renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleId;
  }
}

function loadScript(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SCRIPT}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error("load failed")));
    if (!existing) {
      script.src = GIS_SCRIPT;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

/**
 * "Tiếp tục với Google". Uses the client id the backend reports (GOOGLE_CLIENT_ID);
 * when it is not configured the button stays visible but disabled.
 */
export function GoogleButton({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const [config, setConfig] = useState<AuthConfig | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<AuthConfig>("/api/auth/config")
      .then(({ data }) => setConfig(data))
      .catch(() => setConfig({ googleEnabled: false, otpLength: 6, otpResendCooldownSeconds: 60 }));
  }, []);

  useEffect(() => {
    if (!config?.googleEnabled || !config.googleClientId || !holder.current) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !window.google || !holder.current) return;
        window.google.accounts.id.initialize({
          client_id: config.googleClientId!,
          callback: async ({ credential }) => {
            try {
              const { data } = await postJson<User>("/api/auth/google", { credential });
              onSignedIn(data);
            } catch (e) {
              setError(e instanceof ApiError ? e.message : "Không đăng nhập được bằng Google.");
            }
          },
        });
        window.google.accounts.id.renderButton(holder.current, {
          theme: "filled_black",
          size: "large",
          shape: "rectangular",
          text: "continue_with",
          locale: "vi",
          // Google allows 200 to 400 px; fill the form column up to that.
          width: Math.max(200, Math.min(400, holder.current.offsetWidth || 320)),
        });
      })
      .catch(() => setError("Không tải được nút đăng nhập Google."));
    return () => {
      cancelled = true;
    };
  }, [config, onSignedIn]);

  if (config && !config.googleEnabled) {
    return (
      <button
        type="button"
        disabled
        title="Đăng nhập Google chưa được cấu hình (GOOGLE_CLIENT_ID trống)"
        className="w-full min-h-[48px] border border-outline rounded-sm font-label text-label-md uppercase tracking-widest text-on-surface-variant opacity-60 cursor-not-allowed"
      >
        Tiếp tục với Google · chưa cấu hình
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-xs">
      {/* The page uses color-scheme: dark; Google's iframe is light, and a mismatch makes the browser
          paint an opaque white box behind it. "light" here keeps the iframe transparent. */}
      <div ref={holder} style={{ colorScheme: "light" }} className="w-full min-h-[44px] flex justify-center" />
      {error && <p className="font-body text-body-sm text-error">{error}</p>}
    </div>
  );
}
