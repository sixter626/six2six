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
  estilo: { color_fondo?: string; acento?: string } | null;
  plazas_totales: number | null;
};

const CAMPOS =
  "id, slug, serie, titulo, subtitulo, tipo, texto_destacado, resumen, poster_url, hero_tipo, hero_url, fecha_inicio, fecha_fin, lugar_salida, distancia_km, recorrido_titulo, recorrido_texto, recorrido_foto_url, salida_nombre, salida_media_url, comida_nombre, comida_media_url, salida_texto, comida_texto, estilo, plazas_totales";

// Eventos publicados y visibles en la web. Se refrescan al guardar en el panel (etiqueta "eventos").
export async function eventosWeb(): Promise<{ proximos: Evento[]; pasados: Evento[] }> {
  "use cache";
  cacheTag("eventos");
  cacheLife("hours");
  const { data } = await clientePublico()
    .from("eventos")
    .select(CAMPOS)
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
    .select(CAMPOS)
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
