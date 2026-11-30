import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongodb"],
  async redirects() {
    return [{ source: "/experience", destination: "/about", permanent: true }];
  },
};

export default nextConfig;
