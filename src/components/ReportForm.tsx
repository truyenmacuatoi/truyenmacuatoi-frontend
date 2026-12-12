"use client";

import { useRef, useState } from "react";
import { Flag } from "lucide-react";
import { ApiError, api } from "@/lib/api";
import { FormAlert } from "./ui";
import { Turnstile, turnstileEnabled, turnstileHeaders, type TurnstileHandle } from "./Turnstile";

const REASONS = [
  { value: "PRIVACY", label: "Tiết lộ thông tin nhận dạng người thật" },
  { value: "COPYRIGHT", label: "Sao chép hoặc vi phạm bản quyền" },
  { value: "OFFENSIVE", label: "Nội dung phản cảm hoặc vu khống" },
  { value: "OTHER", label: "Lý do khác" },
] as const;

const NOTE_MAX = 1000;

/** Quiet "Báo cáo nội dung" link that opens a short form. Guests can report too. */
export function ReportForm({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(REASONS[0].value);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [captcha, setCaptcha] = useState<string | null>(null);
  const captchaRef = useRef<TurnstileHandle>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (turnstileEnabled && !captcha) {
      setError("Đang kiểm tra chống spam, vui lòng bấm lại sau vài giây.");
      return;
    }
    setSending(true);
    try {
      const { message } = await api<null>(`/api/stories/${encodeURIComponent(slug)}/reports`, {
        method: "POST",
        body: JSON.stringify({ reason, note: note.trim() || null }),
        headers: turnstileHeaders(captcha),
      });
      setSent(message);
      setOpen(false);
      setNote("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không gửi được báo cáo, vui lòng thử lại.");
    } finally {
      setSending(false);
      captchaRef.current?.reset();
    }
  }

  return (
    <section id="bao-cao" aria-label="Báo cáo nội dung" className="mt-gutter-lg pt-gutter-lg border-t border-outline flex flex-col gap-gutter-md">
      <div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="report-form-box"
          onClick={() => {
            setOpen((v) => !v);
            setSent(null);
          }}
          className="min-h-[44px] inline-flex items-center gap-gutter-xs font-label text-label-md uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <Flag size={16} strokeWidth={1.5} aria-hidden="true" />
          Báo cáo nội dung
        </button>
      </div>

      {sent && <FormAlert tone="info" message={sent} />}

      {open && (
        <form
          id="report-form-box"
          onSubmit={submit}
          className="p-gutter-lg bg-surface-container border border-outline rounded-sm flex flex-col gap-gutter-md"
        >
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">Lý do báo cáo</span>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-[44px] w-full bg-surface border-0 border-b border-outline px-0 py-gutter-sm font-body text-body-md text-on-surface focus:outline-none focus:border-on-surface"
            >
              {REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
              Ghi chú thêm (không bắt buộc)
            </span>
            <textarea
              rows={3}
              maxLength={NOTE_MAX}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Mô tả ngắn gọn chi tiết cần rà soát..."
              className="w-full bg-surface border border-outline rounded-sm p-gutter-sm font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-on-surface"
            />
          </label>
          <Turnstile ref={captchaRef} onToken={setCaptcha} onError={setError} />
          <FormAlert message={error} />
          <div className="flex items-center justify-end gap-gutter-md">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="min-h-[44px] px-gutter-md font-label text-label-md uppercase tracking-widest text-on-surface-variant hover:text-on-surface"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={sending}
              className="min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-md uppercase tracking-widest hover:opacity-90 disabled:opacity-60"
            >
              {sending ? "Đang gửi..." : "Gửi báo cáo"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
