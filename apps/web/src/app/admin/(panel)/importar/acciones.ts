"use server";

import { updateTag } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { categoriasWix, listarPostsWix, ricosATexto, urlImagenWix } from "@/lib/wix";

export type ResultadoLote = { ok: boolean; procesados: number; total: number | null; siguiente: number; fin: boolean; errores: string[] };

function categoriaDe(etiquetas: string[]): string {
  const t = etiquetas.join(" ").toLowerCase();
  if (/cr[oó]nica/.test(t)) return "cronicas";
  if (/sponsor|partner|patrocin|marca/.test(t)) return "sponsors";
  if (/historia/.test(t)) return "historia";
  if (/evento|ruta|tour|trackday|calendario|gala/.test(t)) return "eventos";
  return "comunidad";
}

// Copia una imagen de Wix a nuestro almacén. Si ya estaba copiada, reutiliza la misma ruta.
async function copiarImagen(supabase: Awaited<ReturnType<typeof crearClienteServidor>>, url: string): Promise<string> {
  const nombre = decodeURIComponent(url.split("/media/")[1] ?? url.split("/").pop() ?? "img").replace(/[^A-Za-z0-9._-]/g, "_");
  const ruta = `news/wix/${nombre}`;
  const publica = supabase.storage.from("media").getPublicUrl(ruta).data.publicUrl;
  const r = await fetch(url);
  if (!r.ok) return url;
  const buf = await r.arrayBuffer();
  const { error } = await supabase.storage
    .from("media")
    .upload(ruta, buf, { contentType: r.headers.get("content-type") ?? "image/jpeg", cacheControl: "31536000", upsert: false });
  if (error && !/exists|duplicate/i.test(error.message)) return url;
  return publica;
}

export async function importarLote(offset: number, limite = 5): Promise<ResultadoLote> {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") return { ok: false, procesados: 0, total: null, siguiente: offset, fin: true, errores: ["Solo administradores."] };
  const errores: string[] = [];
  try {
    const supabase = await crearClienteServidor();
    const [{ posts, total }, cats] = await Promise.all([listarPostsWix(offset, limite), categoriasWix()]);
    for (const p of posts) {
      try {
        const etiquetas = (p.categoryIds ?? []).map((id) => cats[id]).filter(Boolean);
        const { texto, imagenes } = ricosATexto(p.richContent?.nodes);
        let contenido = texto || p.contentText || "";
        for (const u of [...new Set(imagenes)]) {
          const nueva = await copiarImagen(supabase, u);
          contenido = contenido.split(u).join(nueva);
        }
        const portadaWix = urlImagenWix(p.media?.wixMedia?.image) ?? p.media?.embedMedia?.thumbnail?.url ?? null;
        const portada = portadaWix ? await copiarImagen(supabase, portadaWix) : null;
        const { error } = await supabase.from("posts").upsert(
          {
            wix_id: p.id,
            slug: p.slug,
            titulo: p.title,
            extracto: p.excerpt ?? null,
            contenido,
            portada_url: portada,
            categoria: categoriaDe(etiquetas),
            etiquetas: [...etiquetas, ...(p.hashtags ?? [])],
            publicado_en: p.firstPublishedDate ?? p.lastPublishedDate ?? new Date().toISOString(),
            lectura_min: p.minutesToRead ?? null,
            autor_nombre: "SIX2SIX",
            exclusivo: false,
            ejemplo: false,
          },
          { onConflict: "wix_id" },
        );
        if (error) errores.push(`${p.title}: ${error.message}`);
      } catch (e) {
        errores.push(`${p.title}: ${(e as Error).message}`);
      }
    }
    updateTag("posts");
    const siguiente = offset + posts.length;
    return { ok: true, procesados: posts.length, total, siguiente, fin: posts.length < limite, errores };
  } catch (e) {
    return { ok: false, procesados: 0, total: null, siguiente: offset, fin: true, errores: [(e as Error).message] };
  }
}
