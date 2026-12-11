"use client";

import { useEffect } from "react";

/**
 * Al pulsar un enlace con data-youtube, reproduce el vídeo dentro de su bloque
 * en vez de abrir YouTube. Sin JavaScript, el enlace sigue abriendo YouTube.
 */
export function VideosYouTube() {
  useEffect(() => {
    function alPulsar(e: MouseEvent) {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-youtube]");
      const id = a?.dataset.youtube;
      // El vídeo se reproduce dentro de su propia tarjeta
      const caja = a;
      if (!a || !id || !caja) return;
      e.preventDefault();
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
      iframe.title = a.getAttribute("aria-label") ?? "Vídeo";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      Object.assign(iframe.style, { position: "absolute", inset: "0", width: "100%", height: "100%", border: "0", zIndex: "2", background: "#000" });
      a.removeAttribute("href");
      caja.appendChild(iframe);
    }
    document.addEventListener("click", alPulsar);
    return () => document.removeEventListener("click", alPulsar);
  }, []);
  return null;
}
