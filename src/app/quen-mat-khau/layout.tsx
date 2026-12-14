import type { Metadata } from "next";
import { PRIVATE_ROBOTS } from "@/lib/seo";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = { title: "Quên mật khẩu", robots: PRIVATE_ROBOTS };

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
