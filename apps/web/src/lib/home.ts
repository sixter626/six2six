import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { clientePublico } from "@/lib/supabase/publico";

/** Ajustes de la Home que el equipo cambia desde el panel (tabla paginas, slug "home"). */
export type AjustesHome = {
  hero: {
    origen: "auto" | "evento" | "propio"; // próximo evento · un evento concreto · contenido propio
    evento_id?: string | null;
    etiqueta?: string;
    meta?: string;
    titulo?: string;
    texto?: string;
    media?: "imagen" | "video";
    imagen?: string | null;
    video?: string | null;
    posicion?: "top" | "center" | "bottom";
    capa_color?: string;
    capa_opacidad?: number; // 0 = sin capa
    cta?: string;
    href?: string;
    fuente?: FuenteTitulo; // tipografía del título (Google Fonts)
  };
  recientes: string[]; // ids de eventos: el primero es el destacado
  tv: { url?: string; titulo?: string; foto?: string | null };
  tienda?: string;
  instagram?: string; // URL del feed JSON de Behold
  historia?: { foto?: string | null; posicion?: "top" | "center" | "bottom" }; // bloque "20 años recorriendo Europa"
  app?: { ios?: string; android?: string }; // enlaces de la app de miembros en cada tienda
  sixter?: { foto?: string | null; posicion?: "top" | "center" | "bottom"; oscurecer?: number }; // bloque "Hazte Sixter"
  productos: { url: string; titulo?: string; precio?: string; foto?: string | null; error?: string }[];
};

import type { FuenteTitulo } from "@/lib/fuente-titulo";
export { cssFuente, urlFuente, type FuenteTitulo } from "@/lib/fuente-titulo";

export const HOME_VACIA: AjustesHome = {
  hero: { origen: "auto", posicion: "center", capa_color: "#000000", capa_opacidad: 0, cta: "Ver evento" },
  recientes: [],
  tv: {},
  tienda: "",
  productos: [],
};

export async function ajustesHome(): Promise<AjustesHome> {
  "use cache";
  cacheTag("home");
  cacheLife("hours");
  const { data } = await clientePublico().from("paginas").select("bloques").eq("slug", "home").maybeSingle();
  const b = (data?.bloques && !Array.isArray(data.bloques) ? data.bloques : {}) as Partial<AjustesHome>;
  return { ...HOME_VACIA, ...b, hero: { ...HOME_VACIA.hero, ...(b.hero ?? {}) }, tv: b.tv ?? {} };
}

/** "#000000" + 0.4 → "rgba(0, 0, 0, 0.4)" */
export function colorCapa(hex: string | undefined, opacidad: number | undefined): string | null {
  if (!opacidad || !hex || !/^#[0-9a-f]{6}$/i.test(hex)) return null;
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${opacidad})`;
}
