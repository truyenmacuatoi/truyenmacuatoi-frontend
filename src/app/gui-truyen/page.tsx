import type { Metadata } from "next";
import { PRIVATE_ROBOTS } from "@/lib/seo";
import { SubmitForm } from "./SubmitForm";

export const metadata: Metadata = { title: "Gửi câu chuyện", robots: PRIVATE_ROBOTS };

export default function SubmitPage() {
  return <SubmitForm />;
}
