import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const IS_VERCEL_PRODUCTION = process.env.VERCEL === "1";

const PUBLIC_CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https://cdn.sanity.io https://i.ytimg.com https://i.vimeocdn.com",
  "media-src 'self' https://cdn.sanity.io https:",
  "connect-src 'self' https://challenges.cloudflare.com https://*.api.sanity.io https://*.apicdn.sanity.io https://cdn.sanity.io",
  "frame-src 'self' https://challenges.cloudflare.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.loom.com https://www.figma.com https://embed.figma.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(IS_VERCEL_PRODUCTION ? ["upgrade-insecure-requests"] : []),
];

const STUDIO_CSP_DIRECTIVES = [
  "default-src 'self' https://*.sanity.io https://*.sanity-cdn.com",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://*.sanity.io https://*.sanity-cdn.com",
  "style-src 'self' 'unsafe-inline' https://*.sanity.io https://*.sanity-cdn.com https://fonts.googleapis.com",
  "font-src 'self' data: https://*.sanity.io https://*.sanity-cdn.com https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://cdn.sanity.io https://*.sanity.io https://*.sanity-cdn.com https://lh3.googleusercontent.com https://avatars.githubusercontent.com",
  "media-src 'self' blob: https://cdn.sanity.io https://*.sanity.io",
  "connect-src 'self' https://*.sanity.io https://*.sanity-cdn.com https://*.api.sanity.io wss://*.api.sanity.io https://*.apicdn.sanity.io https://cdn.sanity.io",
  "frame-src 'self' https://*.sanity.io https://*.sanity-cdn.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://*.sanity.io",
  "frame-ancestors 'self'",
  ...(IS_VERCEL_PRODUCTION ? ["upgrade-insecure-requests"] : []),
];

const PUBLIC_CSP = PUBLIC_CSP_DIRECTIVES.join("; ");
const STUDIO_CSP = STUDIO_CSP_DIRECTIVES.join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "64kb",
    },
  },
  serverExternalPackages: ["shiki"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          { key: "Content-Security-Policy", value: PUBLIC_CSP },
        ],
      },
      {
        source: "/studio/:path*",
        headers: [
          { key: "Content-Security-Policy", value: STUDIO_CSP },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
