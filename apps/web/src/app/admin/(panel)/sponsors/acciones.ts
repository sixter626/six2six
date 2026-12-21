"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";

export type EstadoFormulario = { error?: string; ok?: boolean };

const NIVELES = ["main", "premium", "partner", "colaborador"];
const t = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

export async function guardarSponsor(_prev: EstadoFormulario, f: FormData): Promise<EstadoFormulario> {
  await exigirEquipo();
  const id = t(f, "id");
  const nombre = t(f, "nombre");
  const nivel = t(f, "nivel") ?? "partner";
  if (!nombre) return { error: "Falta el nombre." };
  const datos = {
    nombre,
    nivel: NIVELES.includes(nivel) ? nivel : "partner",
    logo_url: t(f, "logo_url"),
    web_url: t(f, "web_url"),
    texto: t(f, "texto"),
    orden: Number.parseInt(t(f, "orden") ?? "0", 10) || 0,
    activo: f.get("activo") === "on",
    categoria: t(f, "categoria"),
    ventaja: t(f, "ventaja"),
    codigo: t(f, "codigo"),
    condiciones: t(f, "condiciones"),
  };
  const supabase = await crearClienteServidor();
  const { data, error } = id
    ? await supabase.from("patrocinadores").update(datos).eq("id", id).select("id").single()
    : await supabase.from("patrocinadores").insert(datos).select("id").single();
  if (error) return { error: `No se pudo guardar: ${error.message}` };
  updateTag("sponsors");
  revalidatePath("/admin/sponsors");
  if (!id) redirect(`/admin/sponsors/${data.id}?creado=1`);
  return { ok: true };
}

export async function borrarSponsor(f: FormData) {
  await exigirEquipo();
  const id = t(f, "id");
  if (id) {
    const supabase = await crearClienteServidor();
    await supabase.from("patrocinadores").delete().eq("id", id);
    updateTag("sponsors");
  }
  revalidatePath("/admin/sponsors");
  redirect("/admin/sponsors");
}
