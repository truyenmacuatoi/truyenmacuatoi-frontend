"use client";

import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { forwardRef } from "react";
import { ArrowLeft } from "lucide-react";

/** Centered column used by the sign-in, verification and password pages. */
export function AuthShell({
  backHref,
  backLabel,
  children,
}: {
  backHref: string;
  backLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-md mx-auto px-page-margin py-gutter-xl md:py-section">
      <Link
        href={backHref}
        className="inline-flex items-center gap-gutter-xs min-h-[44px] font-label text-label-md uppercase tracking-widest text-on-surface-variant hover:text-on-surface"
      >
        <ArrowLeft size={16} strokeWidth={1.5} /> {backLabel}
      </Link>
      <div className="mt-gutter-lg flex flex-col gap-gutter-lg">
        <LogoMark className="h-16 w-auto self-center" />
        {children}
      </div>
    </div>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string };

export const Field = forwardRef<HTMLInputElement, InputProps>(function Field({ label, error, hint, id, ...rest }, ref) {
  const inputId = id ?? rest.name;
  return (
    <label htmlFor={inputId} className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">{label}</span>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`min-h-[48px] px-gutter-md bg-surface-container border ${
          error ? "border-error" : "border-outline focus:border-on-surface-variant"
        } rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 outline-none`}
        {...rest}
      />
      {hint && !error && <span className="font-body text-body-sm text-on-surface-variant">{hint}</span>}
      {error && <span className="font-body text-body-sm text-error">{error}</span>}
    </label>
  );
});

export function PrimaryButton({
  children,
  loading,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={`min-h-[48px] px-gutter-lg inline-flex items-center justify-center bg-primary text-on-primary font-label text-label-md uppercase tracking-widest rounded-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? "Đang xử lý…" : children}
    </button>
  );
}

export function FormAlert({ message, tone = "error" }: { message?: string | null; tone?: "error" | "info" }) {
  if (!message) return null;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`px-gutter-md py-gutter-sm border font-body text-body-sm ${
        tone === "error" ? "border-error/60 text-error" : "border-outline text-on-surface-variant"
      }`}
    >
      {message}
    </p>
  );
}

export function PageTitle({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-gutter-sm">
      {eyebrow && (
        <span className="flex items-center gap-gutter-sm font-label text-label-md uppercase tracking-widest text-on-surface-variant">
          <span className="w-5 h-px bg-accent" /> {eyebrow}
        </span>
      )}
      <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-balance">{title}</h1>
      {lead && <p className="font-body text-body-md text-on-surface-variant text-pretty">{lead}</p>}
    </header>
  );
}
