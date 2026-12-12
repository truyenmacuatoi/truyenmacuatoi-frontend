"use client";

import Link from "next/link";
import { useState } from "react";
import { ShieldCheck, X } from "lucide-react";

/** "Đã đổi tên người & địa điểm" badge with its explanation. */
export function PrivacyBadge() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="min-h-[36px] inline-flex items-center gap-gutter-xs px-gutter-sm border border-outline rounded-sm font-label text-label-sm uppercase tracking-widest text-on-surface-variant hover:text-on-surface hover:border-on-surface-variant"
      >
        <ShieldCheck size={14} strokeWidth={1.5} aria-hidden="true" />
        Đã đổi tên người &amp; địa điểm
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Đã đổi tên người & địa điểm"
          className="absolute left-0 top-full mt-gutter-sm z-30 w-[min(22rem,85vw)] bg-surface-container border border-outline p-gutter-md flex flex-col gap-gutter-sm"
        >
          <div className="flex items-start justify-between gap-gutter-sm">
            <p className="font-label text-label-md uppercase tracking-widest text-on-surface">Đã biên tập</p>
            <button type="button" aria-label="Đóng" onClick={() => setOpen(false)} className="text-on-surface-variant hover:text-on-surface">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Tên người, địa danh và các chi tiết có thể nhận dạng trong câu chuyện đã được người duyệt bài thay đổi nhằm bảo vệ
            quyền riêng tư của những người liên quan. Mọi sự trùng hợp là ngẫu nhiên.
          </p>
          <Link href="/quy-dinh#bao-ve-nguoi-that" className="font-label text-label-sm uppercase tracking-widest underline underline-offset-4">
            Xem Quy định cộng đồng
          </Link>
        </div>
      )}
    </div>
  );
}
