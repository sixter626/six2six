import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "SIX2SIX · Miembros",
  manifest: "/app/manifest.webmanifest",
  appleWebApp: { capable: true, title: "SIX2SIX", statusBarStyle: "black-translucent" },
  icons: { apple: "/app/apple-touch-icon.png" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// App de miembros (web instalable). Fondo negro en todas sus pantallas.
export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-negro text-[15px] text-blanco">{children}</div>;
}
