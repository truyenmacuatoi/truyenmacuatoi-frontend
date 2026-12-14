import type { NextConfig } from "next";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Thiếu biến môi trường ${name}. Hãy sao chép web/.env.example thành web/.env.`);
  }
  return value.replace(/\/$/, "");
}

const apiUrl = requireEnv("API_INTERNAL_URL");
const filesPath = requireEnv("API_FILES_PATH");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The browser talks only to this site; Next.js forwards API calls and images to the backend,
  // so the login cookies stay first-party.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/api/:path*", destination: `${apiUrl}/api/:path*` },
        { source: `${filesPath}/:path*`, destination: `${apiUrl}${filesPath}/:path*` },
      ],
      // A category added later in admin has no cover drawing of its own yet: use the default one.
      fallback: [{ source: "/covers/:slug.svg", destination: "/covers/default.svg" }],
    };
  },
};

export default nextConfig;
