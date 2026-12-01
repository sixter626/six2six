import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";
import { cargarEjemplos, borrarEjemplos } from "./ejemplos";

async function contar(tabla: string, filtro?: [string, string]) {
  const supabase = await crearClienteServidor();
  let q = supabase.from(tabla).select("*", { count: "exact", head: true });
  if (filtro) q = q.eq(filtro[0], filtro[1]);
  const { count } = await q;
  return count ?? 0;
}

export default async function Resumen() {
  const [ejemplos, eventos, publicados, solicitudes, miembros] = await Promise.all([
    contar("eventos", ["ejemplo", "true"]),
    contar("eventos"),
    contar("eventos", ["publicado", "true"]),
    contar("solicitudes_admision", ["estado", "nueva"]),
    contar("perfiles", ["estado", "activo"]),
  ]);
  const tarjetas = [
    { n: eventos, t: "Eventos creados", d: `${publicados} publicados` },
    { n: solicitudes, t: "Solicitudes nuevas", d: "Pendientes de revisar" },
    { n: miembros, t: "Perfiles activos", d: "Miembros y equipo" },
  ];
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="titulo text-4xl">Resumen</h1>
        <Link href="/admin/eventos/nuevo" className="rounded-full bg-verde px-6 py-3 font-bold text-blanco">
          Nuevo evento
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {tarjetas.map((x) => (
          <div key={x.t} className="flex flex-col gap-1 border border-linea p-6">
            <span className="titulo text-4xl">{x.n}</span>
            <span className="font-semibold">{x.t}</span>
            <span className="text-sm text-gris-oscuro">{x.d}</span>
          </div>
        ))}
      </div>
      <section className="flex flex-col gap-3 border border-linea bg-superficie p-6">
        <h2 className="titulo text-xl">Contenido de ejemplo</h2>
        <p className="max-w-2xl text-sm text-gris-oscuro">
          Eventos, News y sponsors de muestra para ver la web llena. Van marcados como ejemplo y se borran de una vez sin tocar lo que hayáis creado vosotros.
          {ejemplos > 0 ? ` Ahora hay ${ejemplos} eventos de ejemplo.` : ""}
        </p>
        <div className="flex flex-wrap gap-3">
          <form action={cargarEjemplos}>
            <button type="submit" className="rounded-full bg-negro px-5 py-2.5 text-sm font-bold text-blanco">
              Cargar ejemplos
            </button>
          </form>
          {ejemplos > 0 && (
            <form action={borrarEjemplos}>
              <button type="submit" className="rounded-full border border-negro px-5 py-2.5 text-sm font-bold">
                Borrar ejemplos
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
