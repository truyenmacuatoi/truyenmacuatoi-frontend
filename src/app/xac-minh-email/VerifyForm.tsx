"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { OtpInput } from "@/components/OtpInput";
import { AuthShell, FormAlert, PageTitle, PrimaryButton } from "@/components/ui";
import { useCountdown } from "@/components/useCountdown";
import { api, ApiError, postJson } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { AuthConfig, OtpIssue, User } from "@/lib/types";
import { startRouteProgress } from "@/components/Loading";

function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const next = safeNext(params.get("next"));
  const { setUser } = useSession();
  const [config, setConfig] = useState<AuthConfig | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useCountdown(0);

  useEffect(() => {
    api<AuthConfig>("/api/auth/config").then(({ data }) => {
      setConfig(data);
      setCooldown(data.otpResendCooldownSeconds);
    });
  }, [setCooldown]);

  const length = config?.otpLength ?? 6;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await postJson<User>("/api/auth/verify-email", { email, code });
      setUser(data);
      startRouteProgress();
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Đã có lỗi xảy ra.");
      setCode("");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError(null);
    try {
      const { data, message } = await postJson<OtpIssue>("/api/auth/resend-otp", { email, purpose: "VERIFY_EMAIL" });
      setInfo(message);
      setCooldown(data.resendCooldownSeconds);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không gửi lại được mã.");
    }
  }

  return (
    <AuthShell backHref="/dang-nhap" backLabel="Quay lại">
      <PageTitle
        eyebrow="Bước cuối cùng"
        title="Xác minh email"
        lead={
          <>
            Chúng tôi đã gửi mã {length} số tới <span className="text-on-surface">{email || "email của bạn"}</span>
          </>
        }
      />
      <form onSubmit={submit} className="flex flex-col gap-gutter-md">
        <OtpInput length={length} value={code} onChange={setCode} invalid={Boolean(error)} />
        <FormAlert message={error} />
        <FormAlert message={info} tone="info" />
        <PrimaryButton type="submit" loading={loading} disabled={code.length !== length || !email}>
          Xác nhận
        </PrimaryButton>
      </form>
      <div className="flex items-center justify-between font-label text-label-sm uppercase tracking-widest">
        <button
          type="button"
          onClick={resend}
          disabled={cooldown > 0 || !email}
          className="text-on-surface disabled:text-on-surface-variant disabled:cursor-not-allowed hover:underline underline-offset-4"
        >
          {cooldown > 0 ? `Gửi lại mã (${cooldown} s)` : "Gửi lại mã"}
        </button>
        <Link href="/dang-nhap?tab=dang-ky" className="text-on-surface-variant hover:text-on-surface">
          Đổi email
        </Link>
      </div>
    </AuthShell>
  );
}
