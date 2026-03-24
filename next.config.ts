import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

if (typeof process !== "undefined") {
  process.on("unhandledRejection", (err: unknown) => {
    const msg = String(err);
    if (msg.includes("HMR") || msg.includes("ping")) return;
    console.error("Unhandled rejection:", err);
  });
}

export default nextConfig;