import { crearClienteServidor } from "@/lib/supabase/server";
import { fechaCorta } from "@/lib/fechas";

/** Eventos para el desplegable "Evento relacionado". */
export async function eventosParaSelector() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("eventos").select("id, titulo, fecha_inicio").order("fecha_inicio", { ascending: false });
  return (data ?? []).map((e) => ({ id: e.id, titulo: e.titulo, fecha: fechaCorta(e.fecha_inicio) }));
}
