import type { Metadata } from "next";
import { Suspense } from "react";
import { PenNameForm } from "./PenNameForm";

export const metadata: Metadata = { title: "Bút danh" };

export default function PenNamePage() {
  return (
    <Suspense>
      <PenNameForm />
    </Suspense>
  );
}
