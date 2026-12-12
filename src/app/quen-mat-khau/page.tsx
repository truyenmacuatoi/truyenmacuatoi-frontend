"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OtpInput } from "@/components/OtpInput";
import { AuthShell, Field, FormAlert, PageTitle, PrimaryButton } from "@/components/ui";
import { useCountdown } from "@/components/useCountdown";
import { api, ApiError, postJson } from "@/lib/api";
import type { AuthConfig, OtpIssue } from "@/lib/types";

type Step = 1 | 2 | 3 | 4;
const STEPS = ["Email", "Mã OTP", "Mật khẩu"];
const CODE_ERRORS = ["OTP_INVALID", "OTP_EXPIRED", "OTP_TOO_MANY_ATTEMPTS"];

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>(1);
  const [length, setLength] = useState(6);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useCountdown(0);

  useEffect(() => {
    api<AuthConfig>("/api/auth/config").then(({ data }) => setLength(data.otpLength)).catch(() => undefined);
  }, []);

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      const { data } = await postJson<OtpIssue>("/api/auth/forgot-password", { email });
      setCooldown(data.resendCooldownSeconds);
      setCode("");
      setStep(2);
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    if (password !== confirm) {
      setFieldErrors({ confirm: "Mật khẩu xác nhận chưa khớp." });
      return;
    }
    setLoading(true);
    try {
      await postJson("/api/auth/reset-password", { email, code, newPassword: password });
      setStep(4);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors);
        if (CODE_ERRORS.includes(err.code)) {
          setCode("");
          setStep(2);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell backHref="/dang-nhap" backLabel="Đăng nhập">
      {step < 4 && (
        <ol className="grid grid-cols-3 gap-gutter-sm">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={`pt-gutter-sm border-t-2 font-label text-label-sm uppercase tracking-widest ${
                i + 1 <= step ? "border-primary text-on-surface" : "border-outline text-on-surface-variant"
              }`}
            >
              0{i + 1} · {label}
            </li>
          ))}
        </ol>
      )}

      {step === 1 && (
        <>
          <PageTitle
            title="Quên mật khẩu"
            lead={`Nhập địa chỉ email đã đăng ký. Chúng tôi sẽ gửi mã ${length} số để đặt lại mật khẩu của bạn.`}
          />
          <form onSubmit={sendCode} className="flex flex-col gap-gutter-md" noValidate>
            <FormAlert message={error} />
            <Field label="Email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErrors.email} />
            <PrimaryButton type="submit" loading={loading}>
              Gửi mã xác nhận
            </PrimaryButton>
          </form>
        </>
      )}

      {step === 2 && (
        <>
          <PageTitle
            title="Nhập mã xác nhận"
            lead={
              <>
                Nếu email đã đăng ký, chúng tôi đã gửi mã {length} số tới <span className="text-on-surface">{email}</span>
              </>
            }
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              setStep(3);
            }}
            className="flex flex-col gap-gutter-md"
          >
            <OtpInput length={length} value={code} onChange={setCode} invalid={Boolean(error)} />
            <FormAlert message={error} />
            <PrimaryButton type="submit" disabled={code.length !== length}>
              Xác nhận
            </PrimaryButton>
          </form>
          <div className="flex items-center justify-between font-label text-label-sm uppercase tracking-widest">
            <button
              type="button"
              onClick={() => sendCode()}
              disabled={cooldown > 0}
              className="disabled:text-on-surface-variant disabled:cursor-not-allowed hover:underline underline-offset-4"
            >
              {cooldown > 0 ? `Gửi lại mã (${cooldown} s)` : "Gửi lại mã"}
            </button>
            <button type="button" onClick={() => setStep(1)} className="text-on-surface-variant hover:text-on-surface">
              Đổi email
            </button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <PageTitle title="Đặt mật khẩu mới" lead="Tạo mật khẩu mới có ít nhất 8 ký tự để bảo vệ tài khoản của bạn." />
          <form onSubmit={resetPassword} className="flex flex-col gap-gutter-md" noValidate>
            <FormAlert message={error} />
            <Field label="Mật khẩu mới" name="newPassword" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={fieldErrors.newPassword} />
            <Field label="Xác nhận mật khẩu" name="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={fieldErrors.confirm} />
            <PrimaryButton type="submit" loading={loading}>
              Cập nhật mật khẩu
            </PrimaryButton>
          </form>
        </>
      )}

      {step === 4 && (
        <>
          <PageTitle title="Đã cập nhật mật khẩu" lead="Mật khẩu đã được cập nhật. Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ." />
          <Link
            href="/dang-nhap"
            className="min-h-[48px] inline-flex items-center justify-center bg-primary text-on-primary font-label text-label-md uppercase tracking-widest rounded-sm"
          >
            Quay lại đăng nhập
          </Link>
        </>
      )}
    </AuthShell>
  );
}
