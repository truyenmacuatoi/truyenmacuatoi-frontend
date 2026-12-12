"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/lib/session";

/** Sends a member who has not picked a pen name yet (new Google sign-up) to /but-danh first. */
export function PenNameGate() {
  const { user } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (user && !user.penNameSet && !pathname.startsWith("/but-danh")) {
      router.replace(`/but-danh?next=${encodeURIComponent(pathname)}`);
    }
  }, [user, pathname, router]);

  return null;
}
