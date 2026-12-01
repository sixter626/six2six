import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";

async function contar(tabla: string, filtro?: [string, string]) {
  const supabase = await crearClienteServidor();
  let q = supabase.from(tabla).select("*", { count: "exact", head: true });
  if (filtro) q = q.eq(filtro[0], filtro[1]);
  const { count } = await q;
  return count ?? 0;
}

export default async function Resumen() {
  const [eventos, publicados, solicitudes, miembros] = await Promise.all([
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
    </div>
  );
}
