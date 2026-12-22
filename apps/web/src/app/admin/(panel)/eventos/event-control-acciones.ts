"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";

// Vincula un evento de la web/app con uno de Event Control (o lo desvincula con "").
export async function vincularEventControl(evento: string, eventControl: string): Promise<{ error?: string }> {
  await exigirEquipo();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("eventos").update({ event_control_id: eventControl || null }).eq("id", evento);
  if (error) return { error: "No se ha podido guardar el vínculo." };
  revalidatePath(`/admin/eventos/${evento}`);
  return {};
}
