import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Fotos del almacén de Supabase: Vercel las sirve reducidas al tamaño de cada tarjeta.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "obrbrngkqotbmrwajgwv.supabase.co", pathname: "/storage/v1/object/public/**" }],
    formats: ["image/avif", "image/webp"],
  },
  // Direcciones antiguas del blog de Wix → Sixter News
  async redirects() {
    return [
      { source: "/post/:slug", destination: "/news/:slug", permanent: true },
      { source: "/blog", destination: "/news", permanent: true },
      // "La esencia de Europe Tour" ahora es "Qué es ET", dentro de Europe Tour
      { source: "/la-esencia-europe-tour", destination: "/europe-tour/que-es-et", permanent: true },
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
