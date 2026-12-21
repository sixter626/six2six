"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";

export type EstadoFormulario = { error?: string; ok?: boolean };

const TIPOS = ["montana", "costa", "puertos", "mixta"];
const t = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};
const n = (f: FormData, k: string) => {
  const v = Number.parseInt(t(f, k) ?? "", 10);
  return Number.isNaN(v) ? null : v;
};
const slugDe = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const escala = (v: number | null) => (v === null ? null : Math.min(5, Math.max(1, v)));

export async function guardarRuta(_prev: EstadoFormulario, f: FormData): Promise<EstadoFormulario> {
  await exigirEquipo();
  const id = t(f, "id");
  const nombre = t(f, "nombre");
  if (!nombre) return { error: "Falta el nombre." };
  const tipo = t(f, "tipo");
  const datos = {
    nombre,
    slug: slugDe(t(f, "slug") ?? nombre),
    zona: t(f, "zona"),
    region: t(f, "region"),
    foto_url: t(f, "foto_url"),
    descripcion: t(f, "descripcion"),
    km: n(f, "km"),
    duracion: t(f, "duracion"),
    desnivel: n(f, "desnivel"),
    dificultad: escala(n(f, "dificultad")),
    trafico: escala(n(f, "trafico")),
    tipo: tipo && TIPOS.includes(tipo) ? tipo : null,
    gpx_url: t(f, "gpx_url"),
    maps_url: t(f, "maps_url"),
    anios: t(f, "anios"),
    orden: n(f, "orden") ?? 0,
    publicada: f.get("publicada") === "on",
  };
  const supabase = await crearClienteServidor();
  const { data, error } = id
    ? await supabase.from("rutas").update(datos).eq("id", id).select("id").single()
    : await supabase.from("rutas").insert(datos).select("id").single();
  if (error) return { error: error.code === "23505" ? "Ya hay una ruta con esa dirección (slug). Cámbiala." : `No se pudo guardar: ${error.message}` };
  revalidatePath("/admin/rutas");
  revalidatePath("/app/rutas", "layout");
  if (!id) redirect(`/admin/rutas/${data.id}?creada=1`);
  return { ok: true };
}

export async function borrarRuta(f: FormData) {
  await exigirEquipo();
  const id = t(f, "id");
  if (id) {
    const supabase = await crearClienteServidor();
    await supabase.from("rutas").delete().eq("id", id);
  }
  revalidatePath("/admin/rutas");
  redirect("/admin/rutas");
}
