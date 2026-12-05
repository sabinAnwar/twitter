import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Milestone 5: "standalone" builds a small server in .next/standalone
  // that the Dockerfile runs. Vercel works with it too.
  output: "standalone",
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
