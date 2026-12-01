"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { localAISO } from "@/lib/fechas";
import { CATEGORIAS } from "@/lib/contenido";

export type EstadoFormulario = { error?: string; ok?: boolean };

function texto(f: FormData, k: string) {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
}
function slugDe(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function guardarPost(_prev: EstadoFormulario, f: FormData): Promise<EstadoFormulario> {
  await exigirEquipo();
  const id = texto(f, "id");
  const titulo = texto(f, "titulo");
  if (!titulo) return { error: "Falta el título." };
  const categoria = texto(f, "categoria") ?? "comunidad";
  const publicado = f.get("publicado") === "on";

  const datos = {
    titulo,
    slug: slugDe(texto(f, "slug") ?? titulo),
    categoria: CATEGORIAS[categoria] ? categoria : "comunidad",
    extracto: texto(f, "extracto"),
    contenido: texto(f, "contenido"),
    portada_url: texto(f, "portada_url"),
    video_url: texto(f, "video_url"),
    autor_nombre: texto(f, "autor_nombre"),
    evento_id: texto(f, "evento_id"),
    exclusivo: f.get("exclusivo") === "on",
    publicado_en: publicado ? (localAISO(f.get("publicado_en")) ?? new Date().toISOString()) : null,
  };

  const supabase = await crearClienteServidor();
  const q = id
    ? supabase.from("posts").update(datos).eq("id", id).select("id").single()
    : supabase.from("posts").insert(datos).select("id").single();
  const { data, error } = await q;
  if (error) {
    if (error.code === "23505") return { error: "Ya existe un artículo con esa dirección web (slug). Cámbiala." };
    return { error: `No se pudo guardar: ${error.message}` };
  }
  // Una crónica queda enlazada desde la ficha de su evento.
  await supabase.from("eventos").update({ cronica_post_id: null }).eq("cronica_post_id", data.id);
  if (datos.categoria === "cronicas" && datos.evento_id) {
    await supabase.from("eventos").update({ cronica_post_id: data.id }).eq("id", datos.evento_id);
  }
  updateTag("eventos");
  revalidatePath("/admin/news");
  updateTag("posts");
  if (!id) redirect(`/admin/news/${data.id}?creado=1`);
  return { ok: true };
}

export async function borrarPost(f: FormData) {
  await exigirEquipo();
  const id = texto(f, "id");
  if (!id) return;
  const supabase = await crearClienteServidor();
  await supabase.from("posts").delete().eq("id", id);
  revalidatePath("/admin/news");
  updateTag("posts");
  redirect("/admin/news");
}

/** Cambia la categoría de varios artículos a la vez (desde la lista). */
export async function cambiarCategoria(f: FormData) {
  await exigirEquipo();
  const categoria = texto(f, "categoria");
  const ids = f.getAll("ids").filter((v): v is string => typeof v === "string");
  const volver = texto(f, "volver") ?? "/admin/news";
  if (categoria && CATEGORIAS[categoria] && ids.length) {
    const supabase = await crearClienteServidor();
    await supabase.from("posts").update({ categoria }).in("id", ids);
    updateTag("posts");
  }
  revalidatePath("/admin/news");
  redirect(volver.startsWith("/admin/news") ? volver : "/admin/news");
}
