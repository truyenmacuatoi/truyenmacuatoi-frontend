import type { Metadata } from "next";
import { PRIVATE_ROBOTS } from "@/lib/seo";
import { Suspense } from "react";
import { VerifyForm } from "./VerifyForm";

export const metadata: Metadata = { title: "Xác minh email", robots: PRIVATE_ROBOTS };

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  );
}
