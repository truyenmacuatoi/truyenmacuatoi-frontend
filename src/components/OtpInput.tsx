"use client";

import { useRef } from "react";

/** One box per digit; paste fills all boxes. */
export function OtpInput({
  length,
  value,
  onChange,
  invalid,
}: {
  length: number;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  function setAt(index: number, digit: string) {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join("").slice(0, length));
  }

  return (
    <div className="flex gap-gutter-sm justify-between" role="group" aria-label="Mã xác minh">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`Chữ số ${i + 1}`}
          value={digit}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            setAt(i, d);
            if (d && i < length - 1) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
            if (pasted) {
              e.preventDefault();
              onChange(pasted);
              refs.current[Math.min(pasted.length, length - 1)]?.focus();
            }
          }}
          className={`w-12 h-14 text-center bg-surface-container border ${
            invalid ? "border-error" : "border-outline focus:border-on-surface-variant"
          } rounded-sm font-headline text-headline-md outline-none`}
        />
      ))}
    </div>
  );
}
