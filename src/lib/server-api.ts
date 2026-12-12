import "server-only";

import type { ApiResponse } from "./types";

function apiBase(): string {
  const url = process.env.API_INTERNAL_URL;
  if (!url) {
    throw new Error("Thiếu biến môi trường API_INTERNAL_URL (xem web/.env.example).");
  }
  return url.replace(/\/$/, "");
}

/** Server-side read from the backend. Returns null on 404 so pages can show notFound(). */
export async function serverGet<T>(path: string): Promise<T | null> {
  const response = await fetch(`${apiBase()}${path}`, { cache: "no-store" });
  if (response.status === 404) {
    return null;
  }
  const body = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !body.success) {
    throw new Error(body.message || `API ${path} trả về ${response.status}`);
  }
  return body.data as T;
}
