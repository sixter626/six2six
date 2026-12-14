import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";
import { fechaCorta } from "@/lib/fechas";
import { TablaEventos } from "./tabla";

export default async function Eventos() {
  const supabase = await crearClienteServidor();
  const { data: eventos, error } = await supabase
    .from("eventos")
    .select("id, titulo, tipo, fecha_inicio, fecha_fin, publicado, plazas_totales, serie, ejemplo")
    .order("fecha_inicio", { ascending: false });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="titulo text-2xl">Eventos</h1>
          <p className="text-gris-oscuro">Lo que guardes aquí sale en la web y en la app.</p>
        </div>
        <Link href="/admin/eventos/nuevo" className="rounded-full bg-verde px-5 py-2 font-bold text-blanco">
          Nuevo evento
        </Link>
      </div>
      {error && <p role="alert">No se pudieron cargar los eventos: {error.message}</p>}
      {eventos && eventos.length === 0 && (
        <div className="tarjeta flex flex-col items-start gap-3">
          <p className="font-semibold">Todavía no hay eventos.</p>
          <Link href="/admin/eventos/nuevo" className="font-semibold text-verde-texto underline">
            Crear el primero
          </Link>
        </div>
      )}
      {eventos && eventos.length > 0 && (
        <TablaEventos
          ahora={Date.now()}
          filas={eventos.map((e) => ({
            id: e.id,
            titulo: e.titulo,
            serie: e.serie,
            tipo: e.tipo,
            fecha_inicio: e.fecha_inicio,
            fecha_fin: e.fecha_fin,
            fecha: fechaCorta(e.fecha_inicio),
            anio: new Date(e.fecha_inicio).getFullYear().toString(),
            plazas: e.plazas_totales,
            publicado: e.publicado,
            ejemplo: e.ejemplo,
          }))}
        />
      )}
    </div>
  );
}
