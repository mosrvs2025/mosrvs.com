import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The Ultimate+ page is a standalone HTML file in public/ultimate. Its image
  // paths are absolute, so it renders the same at /ultimate and /ultimate/.
  async rewrites() {
    return [{ source: "/ultimate", destination: "/ultimate/index.html" }];
  },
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
