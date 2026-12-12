"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { GoogleButton } from "@/components/GoogleButton";
import { AuthShell, Field, FormAlert, PageTitle, PrimaryButton } from "@/components/ui";
import { ApiError, api, postJson } from "@/lib/api";
import { Turnstile, turnstileEnabled, turnstileHeaders, type TurnstileHandle } from "@/components/Turnstile";
import { useSession } from "@/lib/session";
import type { OtpIssue, User } from "@/lib/types";
import { startRouteProgress } from "@/components/Loading";

type Mode = "login" | "register";

/** Only same-site paths are accepted as a redirect target. */
function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { setUser } = useSession();
  const [mode, setMode] = useState<Mode>(params.get("tab") === "dang-ky" ? "register" : "login");
  const [form, setForm] = useState({ email: "", password: "", displayName: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [captcha, setCaptcha] = useState<string | null>(null);
  const captchaRef = useRef<TurnstileHandle>(null);

  const onSignedIn = useCallback(
    (user: User) => {
      setUser(user);
      startRouteProgress();
      router.push(next);
      router.refresh();
    },
    [next, router, setUser],
  );

  const goVerify = (email: string) => {
    startRouteProgress();
    router.push(`/xac-minh-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setMessage(null);
    setLoading(true);
    try {
      if (mode === "login") {
        const { data } = await postJson<User>("/api/auth/login", { email: form.email, password: form.password });
        onSignedIn(data);
      } else {
        if (turnstileEnabled && !captcha) {
          setMessage("Đang kiểm tra chống spam, vui lòng bấm lại sau vài giây.");
          return;
        }
        await api<OtpIssue>("/api/auth/register", {
          method: "POST",
          body: JSON.stringify(form),
          headers: turnstileHeaders(captcha),
        });
        goVerify(form.email.trim().toLowerCase());
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "EMAIL_NOT_VERIFIED") {
          await postJson("/api/auth/resend-otp", { email: form.email, purpose: "VERIFY_EMAIL" }).catch(() => undefined);
          goVerify(form.email.trim().toLowerCase());
          return;
        }
        setErrors(err.fieldErrors);
        setMessage(err.message);
      } else {
        setMessage("Đã có lỗi xảy ra, vui lòng thử lại.");
      }
    } finally {
      setLoading(false);
      if (mode === "register") captchaRef.current?.reset();
    }
  }

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <AuthShell backHref="/" backLabel="Trang chủ">
      <div role="tablist" className="grid grid-cols-2 border-b border-outline">
        {(["login", "register"] as Mode[]).map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setErrors({});
              setMessage(null);
            }}
            className={`min-h-[48px] -mb-px border-b-2 font-label text-label-md uppercase tracking-widest ${
              mode === m ? "border-primary text-on-surface" : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {m === "login" ? "Đăng nhập" : "Đăng ký"}
          </button>
        ))}
      </div>

      <PageTitle
        title={mode === "login" ? "Trở lại trang viết" : "Tạo tài khoản"}
        lead={
          mode === "login"
            ? "Đăng nhập để gửi câu chuyện của riêng bạn và theo dõi trạng thái duyệt bài."
            : "Tài khoản giúp bạn gửi câu chuyện và theo dõi bài đã gửi. Chúng tôi sẽ gửi mã xác minh tới email của bạn."
        }
      />

      <GoogleButton onSignedIn={onSignedIn} />

      <div className="flex items-center gap-gutter-md" aria-hidden="true">
        <span className="flex-1 h-px bg-outline" />
        <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">hoặc</span>
        <span className="flex-1 h-px bg-outline" />
      </div>

      <form onSubmit={submit} className="flex flex-col gap-gutter-md" noValidate>
        <FormAlert message={message} />
        {mode === "register" && (
          <Field
            label="Tên hiển thị"
            name="displayName"
            autoComplete="nickname"
            value={form.displayName}
            onChange={update("displayName")}
            error={errors.displayName}
            hint="Tên này hiện cạnh câu chuyện của bạn, ví dụ minhngoc."
          />
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={update("email")} error={errors.email} />
        <Field
          label="Mật khẩu"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={form.password}
          onChange={update("password")}
          error={errors.password}
          hint={mode === "register" ? "Ít nhất 8 ký tự." : undefined}
        />
        {mode === "login" && (
          <Link href="/quen-mat-khau" className="self-end font-label text-label-sm uppercase tracking-widest text-on-surface-variant hover:text-on-surface">
            Quên mật khẩu?
          </Link>
        )}
        {mode === "register" && <Turnstile ref={captchaRef} onToken={setCaptcha} onError={setMessage} />}
        {mode === "register" && (
          <p className="font-body text-body-sm text-on-surface-variant">
            Tài khoản chỉ dùng để gửi truyện và theo dõi trạng thái duyệt, không được công khai. Xem{" "}
            <Link href="/chinh-sach-rieng-tu" className="text-on-surface underline underline-offset-4">
              Chính sách quyền riêng tư
            </Link>
            .
          </p>
        )}
        <PrimaryButton type="submit" loading={loading}>
          {mode === "login" ? "Đăng nhập" : "Đăng ký"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}
