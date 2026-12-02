import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";

const NIVELES: Record<string, string> = { main: "Main sponsor", premium: "Premium partner", partner: "Partner", colaborador: "Colaborador" };
const ORDEN = ["main", "premium", "partner", "colaborador"];

export default async function SponsorsAdmin() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.from("patrocinadores").select("id, nombre, nivel, logo_url, orden, activo, ejemplo").order("orden");
  const lista = (data ?? []).sort((a, b) => ORDEN.indexOf(a.nivel) - ORDEN.indexOf(b.nivel) || a.orden - b.orden);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="titulo text-4xl">Sponsors</h1>
          <p className="text-gris-oscuro">Los logos de la Home y la página Sponsors.</p>
        </div>
        <Link href="/admin/sponsors/nuevo" className="rounded-full bg-verde px-6 py-3 font-bold text-blanco">Nuevo sponsor</Link>
      </div>
      {error && <p role="alert">No se pudieron cargar: {error.message}</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((s) => (
          <li key={s.id}>
            <Link href={`/admin/sponsors/${s.id}`} className="flex flex-col gap-3 border border-linea p-4 hover:border-negro">
              <span className="flex h-20 items-center justify-center bg-superficie">
                {s.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.logo_url} alt={s.nombre} className="max-h-[70%] max-w-[80%] object-contain" />
                ) : (
                  <span className="text-sm font-bold text-gris-oscuro">Sin logo</span>
                )}
              </span>
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">{s.nombre}</span>
                <span className="text-sm text-gris-oscuro">{NIVELES[s.nivel] ?? s.nivel}</span>
              </span>
              <span className="flex gap-2">
                {!s.activo && <span className="rounded-full bg-superficie px-3 py-1 text-xs font-bold text-gris-oscuro">Oculto</span>}
                {s.ejemplo && <span className="rounded-full border border-linea px-3 py-1 text-xs font-bold text-gris-oscuro">Ejemplo</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
