import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  serverExternalPackages: ["mongodb"],
  experimental: {
    inlineCss: true,
    optimizePackageImports: ["lucide-react", "recharts", "date-fns"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [{ source: "/experience", destination: "/about", permanent: true }];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/:section(courses|sessions|reflections|publications)/:slug",
          has: [{ type: "query" as const, key: "preview", value: "1" }],
          destination: "/dynamic-route/:section/:slug",
        },
        {
          source: "/courses/:slug",
          has: [{ type: "query" as const, key: "invite" }],
          destination: "/dynamic-route/courses/:slug",
        },
        ...["q", "category", "availability"].map((key) => ({
          source: "/:section(courses|reflections|publications|gallery|resources)",
          has: [{ type: "query" as const, key }],
          destination: "/dynamic-route/:section",
        })),
        {
          source: "/resources",
          has: [{ type: "query" as const, key: "resource" }],
          destination: "/dynamic-route/resources",
        },
        ...["subject", "category"].map((key) => ({
          source: "/contact",
          has: [{ type: "query" as const, key }],
          destination: "/dynamic-route/contact",
        })),
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/videos/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "Accept-Ranges", value: "bytes" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=31536000" }],
      },
      {
        source: "/favicon.svg",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=31536000" }],
      },
    ];
  },
};

export default nextConfig;
