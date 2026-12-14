"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, X, CheckCircle2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Category, MyStory, Quota, SubmissionRules } from "@/lib/types";
import { Field, FormAlert, PageTitle, PrimaryButton } from "@/components/ui";
import { Turnstile, turnstileEnabled, turnstileHeaders, type TurnstileHandle } from "@/components/Turnstile";
import { PageLoader } from "@/components/Loading";

interface Picked {
  file: File;
  url: string;
}

const CONSENTS = [
  {
    key: "consentEditing",
    label: "Tôi đồng ý để người duyệt bài chỉnh sửa câu chuyện mà không thay đổi nội dung chính.",
  },
  {
    key: "consentPrivacy",
    label:
      "Tôi đồng ý để người duyệt bài thay đổi tên người, địa điểm và các chi tiết có thể nhận dạng nhằm bảo vệ những người liên quan.",
  },
  { key: "consentPublish", label: "Tôi đồng ý chia sẻ câu chuyện này trên trang." },
  {
    key: "consentRules",
    label:
      "Câu chuyện không chứa nội dung trái Quy định cộng đồng (không hướng dẫn bùa chú, cúng bái, không quảng cáo dịch vụ tâm linh, không bạo lực ghê rợn, không xúc phạm hay nhắm vào người thật).",
  },
] as const;

type ConsentKey = (typeof CONSENTS)[number]["key"];

function formatMb(bytes: number) {
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10}MB`;
}

function typeLabel(types: string[]) {
  return types.map((t) => t.replace("image/", "").replace("jpeg", "JPG").toUpperCase()).join(", ");
}

export function SubmitForm() {
  const router = useRouter();
  const { user, loading } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [rules, setRules] = useState<SubmissionRules | null>(null);
  const [quota, setQuota] = useState<Quota | null>(null);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [location, setLocation] = useState("");
  const [content, setContent] = useState("");
  const [images, setImages] = useState<Picked[]>([]);
  /** Optional fifth promise: the site owner may adapt the story into video/audio. */
  const [consentAdaptation, setConsentAdaptation] = useState(false);
  const [consents, setConsents] = useState<Record<ConsentKey, boolean>>({
    consentEditing: false,
    consentPrivacy: false,
    consentPublish: false,
    consentRules: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [captcha, setCaptcha] = useState<string | null>(null);
  const captchaRef = useRef<TurnstileHandle>(null);
  const [done, setDone] = useState<MyStory | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/dang-nhap?next=/gui-truyen");
    }
  }, [loading, user, router]);

  useEffect(() => {
    api<Category[]>("/api/categories").then((r) => setCategories(r.data)).catch(() => undefined);
    api<SubmissionRules>("/api/submission-rules").then((r) => setRules(r.data)).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (user) {
      api<Quota>("/api/me/quota").then((r) => setQuota(r.data)).catch(() => undefined);
    }
  }, [user, done]);

  // Free the preview URLs when the page goes away.
  const imagesRef = useRef(images);
  imagesRef.current = images;
  useEffect(() => () => imagesRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const minLength = rules?.minContentLength ?? 300;
  const maxImages = rules?.maxImages ?? 5;
  const length = content.trim().length;
  const allConsents = CONSENTS.every((c) => consents[c.key]);
  const blocked = quota !== null && quota.remaining <= 0;

  const accept = useMemo(() => (rules?.allowedContentTypes ?? ["image/jpeg", "image/png", "image/webp"]).join(","), [rules]);

  function clearError(key: string) {
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...images];
    const problems: string[] = [];
    for (const file of Array.from(list)) {
      if (next.length >= maxImages) {
        problems.push(`Chỉ được gửi tối đa ${maxImages} ảnh.`);
        break;
      }
      if (rules && !rules.allowedContentTypes.includes(file.type)) {
        problems.push(`${file.name}: chỉ nhận ${typeLabel(rules.allowedContentTypes)}.`);
        continue;
      }
      if (rules && file.size > rules.maxFileSizeBytes) {
        problems.push(`${file.name}: ảnh vượt quá ${formatMb(rules.maxFileSizeBytes)}.`);
        continue;
      }
      next.push({ file, url: URL.createObjectURL(file) });
    }
    setImages(next);
    setErrors((e) => ({ ...e, images: problems.join(" ") }));
    if (fileInput.current) fileInput.current.value = "";
  }

  function removeImage(index: number) {
    setImages((list) => {
      URL.revokeObjectURL(list[index].url);
      return list.filter((_, i) => i !== index);
    });
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "Vui lòng nhập tiêu đề.";
    if (!categoryId) e.categoryId = "Vui lòng chọn chủ đề.";
    if (length < minLength) e.content = `Câu chuyện cần tối thiểu ${minLength} ký tự.`;
    if (!allConsents) e.consents = "Bạn cần đồng ý cả bốn mục trước khi gửi.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    if (turnstileEnabled && !captcha) {
      setFormError("Đang kiểm tra chống spam, vui lòng bấm lại sau vài giây.");
      return;
    }
    const data = {
      title: title.trim(),
      categoryId,
      location: location.trim() || null,
      content,
      ...consents,
      consentAdaptation,
    };
    const body = new FormData();
    body.append("data", new Blob([JSON.stringify(data)], { type: "application/json" }));
    images.forEach((p) => body.append("images", p.file));
    setSubmitting(true);
    try {
      const { data: story } = await api<MyStory>("/api/me/stories", {
        method: "POST",
        body,
        headers: turnstileHeaders(captcha),
      });
      images.forEach((p) => URL.revokeObjectURL(p.url));
      setImages([]);
      setDone(story);
      window.scrollTo({ top: 0 });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError("Không gửi được câu chuyện, vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
      captchaRef.current?.reset();
    }
  }

  if (loading || !user) {
    return <PageLoader />;
  }

  if (done) {
    return (
      <div className="max-w-2xl mx-auto px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-lg">
        <CheckCircle2 size={40} strokeWidth={1.25} className="text-accent" aria-hidden="true" />
        <PageTitle
          eyebrow="Đã tiếp nhận"
          title={`“${done.title}”`}
          lead="Cảm ơn bạn đã chia sẻ. Chúng tôi sẽ đọc, đổi tên người và địa điểm để bảo vệ những người liên quan, rồi đăng lên trang. Bạn có thể theo dõi trạng thái trong mục Truyện của tôi."
        />
        <div className="flex flex-wrap gap-gutter-md">
          <Link
            href="/truyen-cua-toi"
            className="min-h-[48px] px-gutter-lg inline-flex items-center bg-primary text-on-primary font-label text-label-md uppercase tracking-widest rounded-sm"
          >
            Truyện của tôi
          </Link>
          <button
            type="button"
            onClick={() => {
              setDone(null);
              setTitle("");
              setLocation("");
              setContent("");
              setCategoryId("");
              setConsents({ consentEditing: false, consentPrivacy: false, consentPublish: false, consentRules: false });
              setConsentAdaptation(false);
            }}
            className="min-h-[48px] px-gutter-lg border border-outline font-label text-label-md uppercase tracking-widest rounded-sm hover:border-on-surface-variant"
          >
            Gửi thêm truyện
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-xl">
      <PageTitle
        eyebrow="Gửi câu chuyện"
        title="Kể lại điều bạn đã gặp"
        lead={
          <>
            Mỗi câu chuyện đều được đọc và chỉnh sửa trước khi đăng. Đọc{" "}
            <Link href="/quy-dinh" className="underline underline-offset-4 text-on-surface">
              quy định cộng đồng
            </Link>{" "}
            trước khi gửi nhé.
          </>
        }
      />

      {quota && (
        <p
          className={`px-gutter-md py-gutter-sm border font-body text-body-sm ${
            blocked ? "border-error/60 text-error" : "border-outline text-on-surface-variant"
          }`}
        >
          {blocked
            ? `Bạn đang có ${quota.pending} truyện chờ duyệt, đạt giới hạn ${quota.limit}. Hãy đợi các truyện đó được duyệt rồi gửi tiếp.`
            : `Bạn còn ${quota.remaining}/${quota.limit} lượt gửi (tính theo số truyện đang chờ duyệt).`}
        </p>
      )}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-gutter-lg">
        <Field
          label="Tiêu đề"
          name="title"
          value={title}
          maxLength={200}
          onChange={(e) => {
              setTitle(e.target.value);
              clearError("title");
            }}
          placeholder="Ví dụ: Tiếng gõ cửa lúc ba giờ sáng"
          error={errors.title}
        />

        <label htmlFor="categoryId" className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">Chủ đề</span>
          <select
            id="categoryId"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              clearError("categoryId");
            }}
            aria-invalid={errors.categoryId ? true : undefined}
            className={`min-h-[48px] px-gutter-md bg-surface-container border ${
              errors.categoryId ? "border-error" : "border-outline"
            } rounded-sm font-body text-body-md text-on-surface outline-none`}
          >
            <option value="">Chọn chủ đề</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <span className="font-body text-body-sm text-error">{errors.categoryId}</span>}
        </label>

        <Field
          label="Địa điểm (không bắt buộc)"
          name="location"
          value={location}
          maxLength={200}
          onChange={(e) => {
              setLocation(e.target.value);
              clearError("location");
            }}
          placeholder="Ví dụ: Một con dốc ở Đà Lạt"
          hint="Bạn cứ ghi đúng nơi xảy ra. Biên tập viên sẽ đổi tên trước khi đăng."
          error={errors.location}
        />

        <label htmlFor="content" className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">Câu chuyện</span>
          <textarea
            id="content"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              clearError("content");
            }}
            rows={14}
            maxLength={rules?.maxContentLength}
            aria-invalid={errors.content ? true : undefined}
            placeholder="Kể lại từ đầu: khi đó bạn ở đâu, với ai, chuyện gì đã xảy ra…"
            className={`px-gutter-md py-gutter-sm bg-surface-container border ${
              errors.content ? "border-error" : "border-outline focus:border-on-surface-variant"
            } rounded-sm font-body text-body-lg leading-relaxed text-on-surface placeholder:text-on-surface-variant/60 outline-none resize-y`}
          />
          <span className={`font-label text-label-sm ${length < minLength ? "text-on-surface-variant" : "text-accent"}`}>
            {length.toLocaleString("vi-VN")} / tối thiểu {minLength} ký tự
          </span>
          {errors.content && <span className="font-body text-body-sm text-error">{errors.content}</span>}
        </label>

        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
            Hình ảnh (không bắt buộc, tối đa {maxImages})
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-gutter-sm">
            {images.map((p, i) => (
              <div key={p.url} className="relative aspect-square border border-outline overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.file.name} className="w-full h-full object-cover" />
                <button
                  type="button"
                  aria-label={`Bỏ ảnh ${p.file.name}`}
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 w-8 h-8 inline-flex items-center justify-center bg-background/80 text-on-surface"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </div>
            ))}
            {images.length < maxImages && (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="aspect-square border border-dashed border-outline flex flex-col items-center justify-center gap-gutter-xs text-on-surface-variant hover:text-on-surface hover:border-on-surface-variant"
              >
                <ImagePlus size={20} strokeWidth={1.5} aria-hidden="true" />
                <span className="font-label text-label-sm uppercase tracking-widest">Thêm ảnh</span>
              </button>
            )}
          </div>
          <input ref={fileInput} type="file" accept={accept} multiple hidden onChange={(e) => addFiles(e.target.files)} />
          <span className="font-body text-body-sm text-on-surface-variant">
            {rules ? `${typeLabel(rules.allowedContentTypes)}, mỗi ảnh tối đa ${formatMb(rules.maxFileSizeBytes)}.` : "JPG, PNG hoặc WebP."}
          </span>
          {errors.images && <span className="font-body text-body-sm text-error">{errors.images}</span>}
        </div>

        <fieldset className="flex flex-col gap-gutter-sm border-t border-outline pt-gutter-lg">
          <legend className="sr-only">Cam kết</legend>
          {CONSENTS.map((c) => (
            <label key={c.key} className="flex items-start gap-gutter-sm cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={consents[c.key]}
                onChange={(e) => {
                  setConsents((v) => ({ ...v, [c.key]: e.target.checked }));
                  clearError("consents");
                }}
                className="mt-1 w-5 h-5 accent-[var(--color-accent)] shrink-0"
              />
              <span className="font-body text-body-md text-on-surface">{c.label}</span>
            </label>
          ))}
          {errors.consents && <span className="font-body text-body-sm text-error">{errors.consents}</span>}
          <label className="flex items-start gap-gutter-sm cursor-pointer min-h-[44px] pt-gutter-sm border-t border-outline/60">
            <input
              type="checkbox"
              checked={consentAdaptation}
              onChange={(e) => setConsentAdaptation(e.target.checked)}
              className="mt-1 w-5 h-5 accent-[var(--color-accent)] shrink-0"
            />
            <span className="font-body text-body-md text-on-surface-variant">
              Đồng ý cho chủ trang đọc và chuyển thể truyện thành video/audio, kể cả trên nền tảng có kiếm tiền (không bắt buộc).
            </span>
          </label>
        </fieldset>

        <Turnstile ref={captchaRef} onToken={setCaptcha} onError={setFormError} />
        <FormAlert message={formError} />

        <p className="font-body text-body-sm text-on-surface-variant">
          Khi gửi truyện, bạn đồng ý với{" "}
          <Link href="/chinh-sach-rieng-tu" className="text-on-surface underline underline-offset-4">
            Chính sách quyền riêng tư
          </Link>
          .
        </p>
        <PrimaryButton type="submit" loading={submitting} disabled={blocked}>
          Gửi câu chuyện
        </PrimaryButton>
      </form>
    </div>
  );
}
