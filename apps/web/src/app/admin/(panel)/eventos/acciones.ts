"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { localAISO } from "@/lib/fechas";

export type EstadoFormulario = { error?: string; ok?: boolean };

function texto(f: FormData, k: string) {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
}
function entero(f: FormData, k: string) {
  const v = texto(f, k);
  const n = v === null ? null : Number.parseInt(v, 10);
  return n === null || Number.isNaN(n) ? null : n;
}
function slugDe(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function guardarEvento(_prev: EstadoFormulario, f: FormData): Promise<EstadoFormulario> {
  await exigirEquipo();
  const id = texto(f, "id");
  const titulo = texto(f, "titulo");
  const tipo = texto(f, "tipo");
  const fecha_inicio = localAISO(f.get("fecha_inicio"));
  if (!titulo || !tipo || !fecha_inicio) return { error: "Faltan el nombre, el tipo o la fecha de inicio." };

  const datos = {
    titulo,
    tipo,
    slug: texto(f, "slug")
      ? slugDe(texto(f, "slug")!)
      : slugDe(titulo.includes(fecha_inicio.slice(0, 4)) ? titulo : `${titulo}-${fecha_inicio.slice(0, 4)}`),
    serie: texto(f, "serie") ? slugDe(texto(f, "serie")!) : null,
    subtitulo: texto(f, "subtitulo"),
    resumen: texto(f, "resumen"),
    texto_destacado: texto(f, "texto_destacado"),
    fecha_inicio,
    fecha_fin: localAISO(f.get("fecha_fin")),
    lugar_salida: texto(f, "lugar_salida"),
    distancia_km: entero(f, "distancia_km"),
    recorrido_titulo: texto(f, "recorrido_titulo"),
    recorrido_texto: texto(f, "recorrido_texto"),
    recorrido_foto_url: texto(f, "recorrido_foto_url"),
    poster_url: texto(f, "poster_url"),
    hero_tipo: texto(f, "hero_tipo") ?? "imagen",
    hero_url: texto(f, "hero_url"),
    plazas_totales: entero(f, "plazas_totales"),
    lista_espera: f.get("lista_espera") === "on",
    inscripcion_abre: localAISO(f.get("inscripcion_abre")),
    inscripcion_cierra: localAISO(f.get("inscripcion_cierra")),
    whatsapp_grupo_url: texto(f, "whatsapp_grupo_url"),
    roadbook_url: texto(f, "roadbook_url"),
    salida_nombre: texto(f, "salida_nombre"),
    salida_media_url: texto(f, "salida_media_url"),
    comida_nombre: texto(f, "comida_nombre"),
    comida_media_url: texto(f, "comida_media_url"),
    salida_texto: texto(f, "salida_texto"),
    comida_texto: texto(f, "comida_texto"),
    video_url: texto(f, "video_url"),
    cronica_post_id: texto(f, "cronica_post_id"),
    publicado: f.get("publicado") === "on",
    visible_en_web: f.get("visible_en_web") === "on",
    estilo:
      tipo === "tour"
        ? { color_fondo: texto(f, "estilo_fondo") ?? "#0B0B0C", acento: texto(f, "estilo_acento") ?? "#00904F" }
        : {},
    updated_at: new Date().toISOString(),
  };

  const supabase = await crearClienteServidor();
  const q = id
    ? supabase.from("eventos").update(datos).eq("id", id).select("id").single()
    : supabase.from("eventos").insert(datos).select("id").single();
  const { data, error } = await q;
  if (error) {
    if (error.code === "23505") return { error: "Ya existe un evento con esa dirección web (slug). Cámbiala." };
    return { error: `No se pudo guardar: ${error.message}` };
  }
  // Highlights: se sustituyen enteros por la lista del formulario, en su orden
  const crudo = f.get("highlights");
  if (typeof crudo === "string") {
    let lista: { etiqueta?: string; titulo?: string; foto_url?: string }[] = [];
    try {
      lista = JSON.parse(crudo);
    } catch {}
    const filas = lista
      .filter((h) => (h.titulo ?? "").trim() || h.foto_url)
      .map((h, orden) => ({
        evento_id: data.id,
        etiqueta: (h.etiqueta ?? "").trim() || null,
        titulo: (h.titulo ?? "").trim(),
        foto_url: h.foto_url || null,
        orden,
      }));
    const { error: errBorrar } = await supabase.from("evento_highlights").delete().eq("evento_id", data.id);
    if (errBorrar) return { error: `Evento guardado, pero no los highlights: ${errBorrar.message}` };
    if (filas.length) {
      const { error: errH } = await supabase.from("evento_highlights").insert(filas);
      if (errH) return { error: `Evento guardado, pero no los highlights: ${errH.message}` };
    }
  }

  revalidatePath("/admin/eventos");
  updateTag("eventos");
  if (!id) redirect(`/admin/eventos/${data.id}?creado=1`);
  return { ok: true };
}

export async function borrarEvento(f: FormData) {
  await exigirEquipo();
  const id = texto(f, "id");
  if (!id) return;
  const supabase = await crearClienteServidor();
  await supabase.from("eventos").delete().eq("id", id);
  revalidatePath("/admin/eventos");
  updateTag("eventos");
  redirect("/admin/eventos");
}
