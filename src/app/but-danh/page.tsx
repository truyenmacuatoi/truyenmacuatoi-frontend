import type { Metadata } from "next";
import { PRIVATE_ROBOTS } from "@/lib/seo";
import { Suspense } from "react";
import { PenNameForm } from "./PenNameForm";

export const metadata: Metadata = { title: "Bút danh", robots: PRIVATE_ROBOTS };

export default function PenNamePage() {
  return (
    <Suspense>
      <PenNameForm />
    </Suspense>
  );
}
