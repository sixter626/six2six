"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";

export type EstadoSolicitud = "nueva" | "en_revision" | "aprobada" | "rechazada";
export type Nivel = "sixter" | "insider";

const MENSAJES: Record<string, string> = {
  sin_permiso: "Solo un administrador puede revisar solicitudes.",
  falta_motivo: "Escribe el motivo del rechazo.",
  no_existe: "La solicitud ya no existe.",
};

// Cambia el estado de una solicitud. La regla vive en Supabase (revisar_solicitud): solo admins,
// rechazo con motivo y, al aprobar, deja preparada la invitación a la app (sin enviarla todavía).
export async function revisar(id: string, estado: EstadoSolicitud, nivel: Nivel, motivo?: string): Promise<{ error?: string }> {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") return { error: MENSAJES.sin_permiso };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("revisar_solicitud", { p_id: id, p_estado: estado, p_nivel: nivel, p_motivo: motivo ?? null });
  if (error) return { error: MENSAJES[Object.keys(MENSAJES).find((k) => error.message.includes(k)) ?? ""] ?? error.message };
  revalidatePath("/admin/solicitudes");
  revalidatePath(`/admin/solicitudes/${id}`);
  revalidatePath("/admin");
  return {};
}

// Notas internas del equipo sobre la solicitud (no las ve el candidato)
export async function guardarNotas(id: string, notas: string): Promise<{ error?: string }> {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") return { error: MENSAJES.sin_permiso };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("solicitudes_admision").update({ notas_internas: notas.trim() || null }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/admin/solicitudes/${id}`);
  return {};
}
