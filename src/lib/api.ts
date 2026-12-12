import type { ApiResponse } from "./types";

/** Error carrying the backend's code, message and field errors. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

const NETWORK_ERROR = "Không kết nối được máy chủ, vui lòng thử lại.";

async function send<T>(path: string, init: RequestInit): Promise<{ status: number; body: ApiResponse<T> | null }> {
  let response: Response;
  try {
    response = await fetch(path, { credentials: "include", ...init });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", NETWORK_ERROR);
  }
  const text = await response.text();
  let body: ApiResponse<T> | null = null;
  try {
    body = text ? (JSON.parse(text) as ApiResponse<T>) : null;
  } catch {
    body = null;
  }
  return { status: response.status, body };
}

let refreshing: Promise<boolean> | null = null;

/** Renews the short-lived access cookie with the refresh cookie (one call shared by parallel requests). */
function refreshSession(): Promise<boolean> {
  if (!refreshing) {
    refreshing = send("/api/auth/refresh", { method: "POST" })
      .then((r) => r.status === 200)
      .catch(() => false)
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

/**
 * Calls the API through this site's /api proxy. On 401 it refreshes the session once and retries.
 * Returns {data, message}; throws ApiError with the Vietnamese message from the backend.
 */
export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<{ data: T; message: string }> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const { status, body } = await send<T>(path, { ...init, headers });

  if (status === 401 && retry && !path.startsWith("/api/auth/")) {
    if (await refreshSession()) {
      return api<T>(path, init, false);
    }
  }
  if (!body) {
    throw new ApiError(status, "UNKNOWN", NETWORK_ERROR);
  }
  if (!body.success) {
    throw new ApiError(status, body.code, body.message, body.errors ?? {});
  }
  return { data: body.data as T, message: body.message };
}

export const postJson = <T>(path: string, payload: unknown) =>
  api<T>(path, { method: "POST", body: JSON.stringify(payload) });

export const putJson = <T>(path: string, payload: unknown) =>
  api<T>(path, { method: "PUT", body: JSON.stringify(payload) });
