import type { Metadata } from "next";
import { PRIVATE_ROBOTS } from "@/lib/seo";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Đăng nhập", robots: PRIVATE_ROBOTS };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
