import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { clientePublico } from "@/lib/supabase/publico";

// Fotos de la página Historia: salen de las galerías de eventos pasados (importadas de Wix).
// Para cada capítulo se elige un evento de esos años (el Europe Tour si lo hay) y se toman
// su foto destacada y unas cuantas fotos horizontales de su galería.

export type FotosCapitulo = { portada: string | null; fotos: string[]; href: string; evento: string };

type EventoGaleria = { id: string; slug: string; titulo: string; serie: string | null; fecha_inicio: string; galeria_id: string | null };

const esET = (e: EventoGaleria) => e.serie === "et" || e.serie === "europe-tour" || /^europe tour/i.test(e.titulo);

/** "2006–2008" → [2006, 2007, 2008]; "2019" → [2019] */
function anios(rango: string): number[] {
  const [a, b] = rango.split(/[–-]/).map((x) => parseInt(x, 10));
  if (!a) return [];
  const fin = b || a;
  return Array.from({ length: fin - a + 1 }, (_, i) => a + i);
}

/** Las fotos de Wix se piden ya recortadas al tamaño en que se muestran (pesan mucho menos). */
export function fotoWix(url: string, ancho: number, alto: number): string {
  const m = url.match(/^https:\/\/static\.wixstatic\.com\/media\/([^/?#]+)$/);
  if (!m) return url;
  return `${url}/v1/fill/w_${ancho},h_${alto},al_c,q_80,enc_auto/${m[1]}`;
}

/** Reparte n elementos a lo largo de la lista (no solo los primeros, que suelen ser parecidos). */
function repartidas<T>(lista: T[], n: number): T[] {
  if (lista.length <= n) return lista;
  return Array.from({ length: n }, (_, i) => lista[Math.floor(((i + 0.5) * lista.length) / n)]);
}

export async function fotosHistoria(rangos: string[]): Promise<Record<string, FotosCapitulo>> {
  "use cache";
  cacheTag("eventos");
  cacheLife("days");
  const db = clientePublico();
  const { data } = await db
    .from("eventos")
    .select("id, slug, titulo, serie, fecha_inicio, galeria_id")
    .eq("publicado", true)
    .not("galeria_id", "is", null)
    .lt("fecha_inicio", new Date().toISOString())
    .order("fecha_inicio", { ascending: false });
  const eventos = (data ?? []) as EventoGaleria[];

  const resultado: Record<string, FotosCapitulo> = {};
  const usados = new Set<string>();
  await Promise.all(
    rangos.map(async (rango) => {
      const del = eventos.filter((e) => anios(rango).includes(new Date(e.fecha_inicio).getFullYear()));
      // El Europe Tour del capítulo si existe; si no, el evento más reciente de esos años
      const elegido = del.find(esET) ?? del.find((e) => !usados.has(e.id)) ?? del[0];
      if (!elegido?.galeria_id) return;
      usados.add(elegido.id);
      const [{ data: gal }, { data: fotos }] = await Promise.all([
        db.from("galerias").select("portada_url").eq("id", elegido.galeria_id).maybeSingle(),
        db.from("fotos").select("storage_path, ancho, alto").eq("galeria_id", elegido.galeria_id).order("orden").limit(120),
      ]);
      const horizontales = (fotos ?? []).filter((f) => !f.ancho || !f.alto || f.ancho > f.alto).map((f) => f.storage_path as string);
      const portada = (gal?.portada_url as string | null) ?? horizontales[0] ?? null;
      resultado[rango] = {
        portada,
        fotos: repartidas(horizontales.filter((u) => u !== portada), 4),
        href: `/eventos/${elegido.slug}`,
        evento: /\d{4}/.test(elegido.titulo) ? elegido.titulo : `${elegido.titulo} ${new Date(elegido.fecha_inicio).getFullYear()}`,
      };
    }),
  );
  return resultado;
}
