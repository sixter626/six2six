"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";

const MENSAJES: Record<string, string> = {
  sin_permiso: "Solo un administrador puede gestionar inscripciones.",
  falta_motivo: "Escribe el motivo del rechazo.",
  ya_pagada: "Esta inscripción ya está pagada: para anularla hay que reembolsar.",
};

// La regla vive en Supabase (revisar_inscripcion): aprobar, rechazar, marcar pagada (transferencia) o cancelar.
export async function revisarInscripcion(id: string, accion: "aprobar" | "rechazar" | "pagada" | "cancelar", motivo?: string): Promise<{ error?: string }> {
  await exigirEquipo();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("revisar_inscripcion", { p_id: id, p_accion: accion, p_motivo: motivo ?? null });
  if (error) return { error: MENSAJES[Object.keys(MENSAJES).find((k) => error.message.includes(k)) ?? ""] ?? error.message };
  // Transferencia recibida: su factura en Holded (si Holded falla, queda anotado para reintentar)
  if (accion === "pagada") await supabase.functions.invoke("holded-factura", { body: { origen: "inscripcion", id } });
  revalidatePath("/admin/inscripciones");
  revalidatePath("/admin", "layout");
  return {};
}

// Reintenta la factura en Holded de una inscripción pagada (si falló al pagar).
export async function reintentarFactura(id: string): Promise<{ error?: string }> {
  await exigirEquipo();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.functions.invoke("holded-factura", { body: { origen: "inscripcion", id } });
  revalidatePath("/admin/inscripciones");
  if (error) return { error: "Holded no ha podido crear la factura. Revisa los datos fiscales y vuelve a intentarlo." };
  return data?.sin_importe ? { error: "Pagada entera con saldo: no lleva factura." } : {};
}
