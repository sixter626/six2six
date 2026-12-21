"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { localAISO } from "@/lib/fechas";

// Tickets de un evento (tabla tarifas_evento). Solo administradores (lo exige la RLS).
export async function guardarTicket(f: FormData): Promise<{ error?: string }> {
  await exigirEquipo();
  const t = (k: string) => String(f.get(k) ?? "").trim();
  const evento = t("evento_id");
  const precio = Number(t("precio").replace(",", "."));
  if (!evento || !t("nombre")) return { error: "Pon un nombre al ticket." };
  if (!Number.isFinite(precio) || precio < 0) return { error: "El importe no es válido." };
  const tarjeta = f.get("pago_tarjeta") === "on";
  const transferencia = f.get("pago_transferencia") === "on";
  if (!tarjeta && !transferencia) return { error: "Elige al menos una forma de pago." };
  const plazas = t("plazas") ? Number.parseInt(t("plazas"), 10) : null;
  const inicio = localAISO(f.get("venta_inicio"));
  const fin = localAISO(f.get("venta_fin"));
  if (inicio && fin && fin <= inicio) return { error: "El fin de la venta debe ser posterior al inicio." };
  const fila = {
    evento_id: evento,
    nombre: t("nombre"),
    descripcion: t("descripcion") || null,
    precio,
    iva: ["incluido", "mas_iva", "exento"].includes(t("iva")) ? t("iva") : "incluido",
    plazas: plazas && plazas > 0 ? plazas : null,
    venta_inicio: inicio,
    venta_fin: fin,
    pago_tarjeta: tarjeta,
    pago_transferencia: transferencia,
    requiere_aprobacion: t("modo") === "aprobacion",
    con_coche: f.get("con_coche") === "on",
    activo: f.get("activo") === "on",
  };
  const supabase = await crearClienteServidor();
  const id = t("id");
  const { error } = id ? await supabase.from("tarifas_evento").update(fila).eq("id", id) : await supabase.from("tarifas_evento").insert(fila);
  if (error) return { error: "No se ha podido guardar el ticket." };
  revalidatePath(`/admin/eventos/${evento}`);
  return {};
}

export async function borrarTicket(id: string, evento: string): Promise<{ error?: string }> {
  await exigirEquipo();
  const supabase = await crearClienteServidor();
  const { count } = await supabase.from("inscripciones").select("id", { count: "exact", head: true }).eq("tarifa_id", id);
  if (count) return { error: "Este ticket ya tiene inscripciones: desactívalo en lugar de borrarlo." };
  const { error } = await supabase.from("tarifas_evento").delete().eq("id", id);
  if (error) return { error: "No se ha podido borrar." };
  revalidatePath(`/admin/eventos/${evento}`);
  return {};
}

export async function guardarTransferencia(f: FormData): Promise<{ error?: string }> {
  await exigirEquipo();
  const t = (k: string) => String(f.get(k) ?? "").trim() || null;
  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("datos_transferencia")
    .update({ titular: t("titular"), iban: t("iban")?.replace(/\s+/g, " ").toUpperCase() ?? null, banco: t("banco"), nota: t("nota"), updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) return { error: "No se han podido guardar los datos bancarios." };
  revalidatePath("/admin/eventos", "layout");
  return {};
}
