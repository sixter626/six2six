import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIX2SIX",
  description: "Comunidad de propietarios de supercars. Rutas, tours y eventos.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Inter:wght@300..800&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
