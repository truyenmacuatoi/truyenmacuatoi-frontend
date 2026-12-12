"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, putJson } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { User } from "@/lib/types";
import { AuthShell, Field, FormAlert, PrimaryButton } from "@/components/ui";
import { Loader, startRouteProgress } from "@/components/Loading";

function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/but-danh") ? value : "/";
}

/** Pick the pen name shown on published stories: asked once after a Google sign-up, changeable any time. */
export function PenNameForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { user, loading, setUser } = useSession();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/dang-nhap?next=${encodeURIComponent("/but-danh")}`);
      return;
    }
    setName(user.displayName);
  }, [loading, user, router]);

  if (loading || !user) return <Loader label="Đang tải..." />;
  const firstTime = !user.penNameSet;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = name.trim().replace(/\s+/g, " ");
    if (value.length < 2 || value.length > 50) {
      setFieldError("Bút danh cần từ 2 đến 50 ký tự.");
      return;
    }
    setFieldError(undefined);
    setError(null);
    setSaving(true);
    try {
      const { data } = await putJson<User>("/api/me/pen-name", { displayName: value });
      setUser(data);
      if (firstTime) {
        startRouteProgress();
        router.replace(next);
      } else {
        setNotice("Đã lưu bút danh. Các truyện đã đăng của bạn cũng hiện tên mới.");
      }
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors.displayName) setFieldError(err.fieldErrors.displayName);
      else setError(err instanceof ApiError ? err.message : "Không lưu được bút danh.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthShell backHref={firstTime ? "/" : "/truyen-cua-toi"} backLabel={firstTime ? "Trang chủ" : "Truyện của tôi"}>
      <div className="flex flex-col gap-gutter-sm">
        <h1 className="font-display text-headline-lg">{firstTime ? "Chọn bút danh của bạn" : "Đổi bút danh"}</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Bút danh hiện dưới mỗi truyện bạn gửi, dạng “Bạn đọc <span className="text-on-surface">{name.trim() || "…"}</span> gửi”.
          Đừng dùng tên thật nếu bạn không muốn người khác nhận ra. Bạn có thể đổi lại bất cứ lúc nào.
        </p>
      </div>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-gutter-md">
        <Field
          label="Bút danh"
          name="displayName"
          autoComplete="nickname"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldError}
          hint={firstTime ? "Đã gợi ý sẵn một bút danh ngẫu nhiên, bạn có thể giữ nguyên hoặc sửa." : undefined}
        />
        <FormAlert message={error} />
        <FormAlert message={notice} tone="info" />
        <PrimaryButton type="submit" loading={saving}>
          {firstTime ? "Lưu và tiếp tục" : "Lưu bút danh"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}
