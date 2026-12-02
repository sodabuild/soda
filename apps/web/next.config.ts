import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@soda-sdk/core"],
  devIndicators: false,
  // /alpenglow is the demo (the grant proposal links it). /sui was a retired
  // MPC page.
  async redirects() {
    return [
      { source: "/demo", destination: "/alpenglow", permanent: false },
      { source: "/sui", destination: "/", permanent: false },
    ];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
