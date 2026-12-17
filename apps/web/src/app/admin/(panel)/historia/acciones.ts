"use server";

import { revalidatePath, updateTag } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";

export type EstadoHistoria = { error?: string; ok?: boolean; avisos?: string[] };

type Fila = Record<string, string>;
const lista = (f: FormData, k: string): Fila[] => {
  try {
    const v = JSON.parse(String(f.get(k) ?? "[]"));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

/** Copia a nuestro almacén una foto que aún viene de otra web (Wix). Devuelve la dirección nueva o null. */
async function copiarFoto(url: string): Promise<string | null> {
  const supabase = await crearClienteServidor();
  const fuente = url.includes("static.wixstatic.com/media/") ? `${url}/v1/fit/w_2400,h_2400,q_85/${url.split("/").pop()}` : url;
  const r = await fetch(fuente, { cache: "no-store" }).catch(() => null);
  if (!r?.ok) return null;
  const tipo = r.headers.get("content-type") ?? "image/jpeg";
  const ext = tipo.includes("png") ? "png" : tipo.includes("webp") ? "webp" : "jpg";
  const ruta = `historia/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(ruta, await r.arrayBuffer(), { contentType: tipo, cacheControl: "31536000" });
  if (error) return null;
  return supabase.storage.from("media").getPublicUrl(ruta).data.publicUrl;
}

export async function guardarHistoria(_prev: EstadoHistoria, f: FormData): Promise<EstadoHistoria> {
  await exigirEquipo();
  const supabase = await crearClienteServidor();
  const avisos: string[] = [];
  const propio = (u: string) => u.includes(".supabase.co/storage/");

  const capitulos = await Promise.all(
    lista(f, "capitulos").map(async (c, orden) => {
      let foto = (c.foto ?? "").trim() || null;
      if (foto && !propio(foto)) {
        const copia = await copiarFoto(foto);
        if (copia) foto = copia;
        else avisos.push(`No se pudo copiar la foto de ${c.anio}: se sigue mostrando desde su web de origen.`);
      }
      return {
        orden,
        anio: (c.anio ?? "").trim(),
        titulo: (c.titulo ?? "").trim(),
        texto: (c.texto ?? "").trim() || null,
        hitos: (c.hitos ?? "").split(",").map((h) => h.trim()).filter(Boolean),
        foto_url: foto,
        destacado: c.destacado === "si",
        updated_at: new Date().toISOString(),
      };
    }),
  );
  const incompletos = capitulos.filter((c) => !c.titulo);
  if (incompletos.length) return { error: `Falta el título en ${incompletos.map((c) => c.anio || "un capítulo").join(", ")}.` };

  const cifras = lista(f, "cifras")
    .map((c, orden) => ({ orden, valor: (c.valor ?? "").trim(), etiqueta: (c.etiqueta ?? "").trim() }))
    .filter((c) => c.valor && c.etiqueta);

  // Se reemplazan las listas enteras (mismo criterio que las listas de los eventos)
  const del1 = await supabase.from("historia_capitulos").delete().not("id", "is", null);
  if (del1.error) return { error: `No se pudo guardar: ${del1.error.message}` };
  if (capitulos.length) {
    const { error } = await supabase.from("historia_capitulos").insert(capitulos);
    if (error) return { error: `No se pudieron guardar los capítulos: ${error.message}` };
  }
  const del2 = await supabase.from("historia_cifras").delete().not("id", "is", null);
  if (del2.error) return { error: `No se pudieron guardar las cifras: ${del2.error.message}` };
  if (cifras.length) {
    const { error } = await supabase.from("historia_cifras").insert(cifras);
    if (error) return { error: `No se pudieron guardar las cifras: ${error.message}` };
  }

  updateTag("historia");
  revalidatePath("/historia");
  revalidatePath("/admin/historia");
  return { ok: true, avisos };
}
