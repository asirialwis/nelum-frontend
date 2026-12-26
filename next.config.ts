import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Partial prerendering is off on purpose: every page is personal, and prerendered shells cannot carry
  // the per-request nonce that our Content Security Policy needs (see src/proxy.ts).
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
