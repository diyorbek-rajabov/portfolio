import type { NextConfig } from "next";

type RemotePattern = {
  protocol: "http" | "https";
  hostname: string;
  port?: string;
  pathname: string;
};

/** Allow next/image to optimise media served by the API or the configured object storage. */
function remotePatterns(): RemotePattern[] {
  const sources = [
    process.env.API_URL,
    process.env.NEXT_PUBLIC_API_URL,
    process.env.NEXT_PUBLIC_MEDIA_URL,
    "http://127.0.0.1:8000",
    "http://localhost:8000",
  ];
  const patterns: RemotePattern[] = [];
  for (const source of sources) {
    if (!source) continue;
    try {
      const url = new URL(source);
      patterns.push({
        protocol: url.protocol.replace(":", "") as "http" | "https",
        hostname: url.hostname,
        port: url.port || undefined,
        pathname: "/**",
      });
    } catch {
      // ignore malformed values
    }
  }
  return patterns;
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Hide the idle dev-mode badge (errors still surface in development).
  devIndicators: false,
  images: {
    remotePatterns: remotePatterns(),
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
    // Local Django media lives on 127.0.0.1. Allowed in development, or explicitly for a local
    // production test run. Never enable this on a public deployment (SSRF protection).
    dangerouslyAllowLocalIP:
      process.env.NODE_ENV !== "production" || process.env.NEXT_IMAGE_ALLOW_LOCAL_IP === "true",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
