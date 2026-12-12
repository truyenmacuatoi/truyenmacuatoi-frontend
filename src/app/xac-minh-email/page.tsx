import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyForm } from "./VerifyForm";

export const metadata: Metadata = { title: "Xác minh email" };

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  );
}
