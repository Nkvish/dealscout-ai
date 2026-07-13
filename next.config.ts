import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for the Dockerfile's multi-stage build (COPY .next/standalone)
  output: "standalone",
};

export default nextConfig;
