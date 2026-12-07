import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/boss",
  // Lint is a required standalone pre-build step; Next 15.2's legacy lint
  // integration is incompatible with this project's flat ESLint config.
  eslint: { ignoreDuringBuilds: true },
  reactStrictMode: true,
};

export default nextConfig;
