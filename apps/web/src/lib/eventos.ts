import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { clientePublico } from "@/lib/supabase/publico";

export type Evento = {
  id: string;
  slug: string;
  serie: string | null;
  titulo: string;
  subtitulo: string | null;
  tipo: "ruta" | "tour" | "trackday" | "gala" | "otro";
  texto_destacado: string | null;
  resumen: string | null;
  poster_url: string | null;
  hero_tipo: "imagen" | "video";
  hero_url: string | null;
  fecha_inicio: string;
  fecha_fin: string | null;
  lugar_salida: string | null;
  distancia_km: number | null;
  recorrido_titulo: string | null;
  recorrido_texto: string | null;
  recorrido_foto_url: string | null;
  salida_nombre: string | null;
  salida_media_url: string | null;
  comida_nombre: string | null;
  comida_media_url: string | null;
  salida_texto: string | null;
  comida_texto: string | null;
  hoteles_titulo: string | null;
  hoteles_texto: string | null;
  hoteles_media_url: string | null;
  estilo: { color_fondo?: string; acento?: string } | null;
  plazas_totales: number | null;
};

export const CAMPOS_EVENTO =
  "id, slug, serie, titulo, subtitulo, tipo, texto_destacado, resumen, poster_url, hero_tipo, hero_url, fecha_inicio, fecha_fin, lugar_salida, distancia_km, recorrido_titulo, recorrido_texto, recorrido_foto_url, salida_nombre, salida_media_url, comida_nombre, comida_media_url, salida_texto, comida_texto, hoteles_titulo, hoteles_texto, hoteles_media_url, estilo, plazas_totales";

// Eventos publicados y visibles en la web. Se refrescan al guardar en el panel (etiqueta "eventos").
export async function eventosWeb(): Promise<{ proximos: Evento[]; pasados: Evento[] }> {
  "use cache";
  cacheTag("eventos");
  cacheLife("hours");
  const { data } = await clientePublico()
    .from("eventos")
    .select(CAMPOS_EVENTO)
    .eq("publicado", true)
    .eq("visible_en_web", true)
    .order("fecha_inicio", { ascending: true });
  const ahora = Date.now();
  const todos = (data ?? []) as Evento[];
  const finDe = (e: Evento) => new Date(e.fecha_fin ?? e.fecha_inicio).getTime();
  return {
    proximos: todos.filter((e) => finDe(e) >= ahora),
    pasados: todos.filter((e) => finDe(e) < ahora).reverse(),
  };
}

export async function eventoPorSlug(slug: string): Promise<Evento | null> {
  "use cache";
  cacheTag("eventos");
  cacheLife("hours");
  const { data } = await clientePublico()
    .from("eventos")
    .select(CAMPOS_EVENTO)
    .eq("slug", slug)
    .eq("publicado", true)
    .eq("visible_en_web", true)
    .maybeSingle();
  return (data as Evento) ?? null;
}

export function etiquetaTipo(tipo: string) {
  return ({ ruta: "Ruta", tour: "Tour", trackday: "Trackday", gala: "Gala", otro: "Evento" } as Record<string, string>)[tipo] ?? "Evento";
}

export type HighlightEvento = { id: string; etiqueta: string | null; titulo: string; foto_url: string | null };

// Highlights de la ficha (tarjetas 3:4 en scroll horizontal), en su orden.
export async function highlightsDe(eventoId: string): Promise<HighlightEvento[]> {
  "use cache";
  cacheTag("eventos");
  cacheLife("hours");
  const { data } = await clientePublico()
    .from("evento_highlights")
    .select("id, etiqueta, titulo, foto_url")
    .eq("evento_id", eventoId)
    .order("orden");
  return (data ?? []) as HighlightEvento[];
}

// Enlace "Europe Tour" del menú (Home y resto de páginas): el próximo Europe Tour o, si no hay, los tours.
export async function enlaceEuropeTour(): Promise<string> {
  const { proximos } = await eventosWeb();
  const et = proximos.find((e) => e.serie === "et" || e.serie === "europe-tour" || /^europe tour/i.test(e.titulo));
  return et ? `/eventos/${et.slug}` : "/eventos?tipo=tour";
}

export type ContenidoTour = {
  cifras: { id: string; valor: string; etiqueta: string }[];
  etapas: { id: string; dia: number; origen: string; destino: string; km: number | null }[];
  hoteles: { id: string; nombre: string; ciudad: string | null; texto: string | null; foto_url: string | null; web_url: string | null }[];
  videos: { id: string; url: string; titulo: string | null }[];
};

// Bloques propios del tour: cifras, etapas del recorrido, hoteles y vídeos (en su orden).
export async function contenidoTour(eventoId: string): Promise<ContenidoTour> {
  "use cache";
  cacheTag("eventos");
  cacheLife("hours");
  const db = clientePublico();
  const [c, e, h, v] = await Promise.all([
    db.from("evento_cifras").select("id, valor, etiqueta").eq("evento_id", eventoId).order("orden"),
    db.from("evento_etapas").select("id, dia, origen, destino, km").eq("evento_id", eventoId).order("orden"),
    db.from("evento_hoteles").select("id, nombre, ciudad, texto, foto_url, web_url").eq("evento_id", eventoId).order("orden"),
    db.from("evento_videos").select("id, url, titulo").eq("evento_id", eventoId).order("orden"),
  ]);
  return {
    cifras: (c.data ?? []) as ContenidoTour["cifras"],
    etapas: (e.data ?? []) as ContenidoTour["etapas"],
    hoteles: (h.data ?? []) as ContenidoTour["hoteles"],
    videos: (v.data ?? []) as ContenidoTour["videos"],
  };
}

// Identificador de un vídeo de YouTube a partir de su enlace (watch, youtu.be, shorts o embed).
export function idYouTube(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}
