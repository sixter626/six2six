import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";
import { fechaCorta } from "@/lib/fechas";

const TIPOS: Record<string, string> = { ruta: "Ruta", tour: "Tour", trackday: "Trackday", gala: "Gala", otro: "Otro" };

export default async function Eventos() {
  const supabase = await crearClienteServidor();
  const { data: eventos, error } = await supabase
    .from("eventos")
    .select("id, titulo, tipo, fecha_inicio, publicado, plazas_totales, serie, ejemplo")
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
        <div className="tarjeta overflow-x-auto !p-0">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-linea bg-superficie text-xs font-bold tracking-widest text-gris-oscuro uppercase">
                <th className="py-3 pl-5 pr-4">Evento</th>
                <th className="py-3 pr-4">Tipo</th>
                <th className="py-3 pr-4">Fecha</th>
                <th className="py-3 pr-4">Plazas</th>
                <th className="py-3 pr-5">Estado</th>
              </tr>
            </thead>
            <tbody>
              {eventos.map((e) => (
                <tr key={e.id} className="border-b border-linea last:border-0 hover:bg-superficie/60">
                  <td className="py-4 pl-5 pr-4">
                    <Link href={`/admin/eventos/${e.id}`} className="font-semibold hover:underline">
                      {e.titulo}
                    </Link>
                    {e.serie && <span className="block text-[13px] text-gris-oscuro">Serie: {e.serie}</span>}
                  </td>
                  <td className="py-4 pr-4">{TIPOS[e.tipo] ?? e.tipo}</td>
                  <td className="py-4 pr-4">{fechaCorta(e.fecha_inicio)}</td>
                  <td className="py-4 pr-4">{e.plazas_totales ?? "—"}</td>
                  <td className="py-4 pr-5">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${e.publicado ? "bg-verde text-blanco" : "bg-superficie text-gris-oscuro"}`}
                    >
                      {e.publicado ? "Publicado" : "Borrador"}
                    </span>
                    {e.ejemplo && (
                      <span className="ml-2 rounded-full border border-linea px-3 py-1 text-xs font-bold text-gris-oscuro">Ejemplo</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
