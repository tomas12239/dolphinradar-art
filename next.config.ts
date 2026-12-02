import type { NextConfig } from "next";

const config: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  experimental: {
    cpus: 1,
  },
  poweredByHeader: false,
  devIndicators: false,
  images: {
    unoptimized: true,
  },
};

export default config;
