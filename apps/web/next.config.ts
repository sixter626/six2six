import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Direcciones antiguas del blog de Wix → Sixter News
  async redirects() {
    return [
      { source: "/post/:slug", destination: "/news/:slug", permanent: true },
      { source: "/blog", destination: "/news", permanent: true },
    ];
  },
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
