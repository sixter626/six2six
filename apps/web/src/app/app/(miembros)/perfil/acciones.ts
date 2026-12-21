"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";

// Cada miembro edita sus propios datos. La regla RLS de perfiles impide tocar estado, nivel, rol o nº.
async function yo() {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, id: user?.id };
}

export async function guardarDatos(datos: FormData): Promise<{ error?: string }> {
  const { supabase, id } = await yo();
  if (!id) return { error: "Tu sesión ha caducado. Vuelve a entrar." };
  const t = (k: string) => String(datos.get(k) ?? "").trim();
  if (!t("nombre")) return { error: "El nombre es obligatorio." };
  const { error } = await supabase
    .from("perfiles")
    .update({ nombre: t("nombre"), apellidos: t("apellidos") || null, apodo: t("apodo").slice(0, 30) || null, telefono: t("telefono") || null, poblacion: t("poblacion") || null, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: "No se han podido guardar los datos." };
  revalidatePath("/app", "layout");
  return {};
}

const AVISOS = ["notif_push", "notif_whatsapp", "acepta_marketing"] as const;

export async function cambiarAviso(campo: (typeof AVISOS)[number], valor: boolean): Promise<{ error?: string }> {
  if (!AVISOS.includes(campo)) return { error: "Opción no válida." };
  const { supabase, id } = await yo();
  if (!id) return { error: "Tu sesión ha caducado." };
  const { error } = await supabase.from("perfiles").update({ [campo]: valor, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return { error: "No se ha podido guardar." };
  revalidatePath("/app/perfil");
  return {};
}

// Copilotos guardados: nombre, apellidos, email y teléfono. La regla RLS solo deja tocar los propios.
export async function guardarCopiloto(datos: FormData): Promise<{ error?: string }> {
  const { supabase, id } = await yo();
  if (!id) return { error: "Tu sesión ha caducado. Vuelve a entrar." };
  const t = (k: string) => String(datos.get(k) ?? "").trim();
  if (!t("nombre")) return { error: "El nombre es obligatorio." };
  const email = t("email").toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Revisa el email." };
  const fila = { nombre: t("nombre"), apellidos: t("apellidos") || null, email: email || null, telefono: t("telefono") || null };
  const copiloto = t("id");
  const { error } = copiloto
    ? await supabase.from("copilotos").update(fila).eq("id", copiloto).eq("perfil_id", id)
    : await supabase.from("copilotos").insert({ ...fila, perfil_id: id });
  if (error) return { error: "No se ha podido guardar el copiloto." };
  revalidatePath("/app/perfil", "layout");
  revalidatePath("/app/eventos", "layout");
  return {};
}

export async function borrarCopiloto(copiloto: string): Promise<{ error?: string }> {
  const { supabase, id } = await yo();
  if (!id) return { error: "Tu sesión ha caducado." };
  const { error } = await supabase.from("copilotos").delete().eq("id", copiloto).eq("perfil_id", id);
  if (error) return { error: "No se ha podido borrar." };
  revalidatePath("/app/perfil", "layout");
  return {};
}
