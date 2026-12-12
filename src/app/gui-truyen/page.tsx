import type { Metadata } from "next";
import { SubmitForm } from "./SubmitForm";

export const metadata: Metadata = { title: "Gửi câu chuyện" };

export default function SubmitPage() {
  return <SubmitForm />;
}
