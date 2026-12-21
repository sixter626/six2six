import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";

const TIPOS: Record<string, string> = { montana: "Montaña", costa: "Costa", puertos: "Puertos", mixta: "Mixta" };

export default async function RutasAdmin() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.from("rutas").select("id, nombre, zona, foto_url, km, tipo, dificultad, trafico, gpx_url, publicada").order("orden").order("nombre");
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="titulo text-2xl">Rutas</h1>
          <p className="text-gris-oscuro">El directorio de rutas de la app (Club → Rutas), con foto, valoración y track.</p>
        </div>
        <Link href="/admin/rutas/nuevo" className="rounded-full bg-verde px-5 py-2 font-bold text-blanco">Nueva ruta</Link>
      </div>
      {error && <p role="alert">No se pudieron cargar: {error.message}</p>}
      {data?.length === 0 && <p className="text-gris-oscuro">Todavía no hay rutas. Crea la primera con “Nueva ruta”.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(data ?? []).map((r) => (
          <li key={r.id}>
            <Link href={`/admin/rutas/${r.id}`} className="tarjeta flex flex-col gap-3 !p-4 hover:border-gris">
              <span className="block aspect-[2/1] overflow-hidden bg-superficie">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.foto_url && <img src={r.foto_url} alt="" className="h-full w-full object-cover" />}
              </span>
              <span className="flex flex-col">
                <span className="font-semibold">{r.nombre}</span>
                <span className="text-[13px] text-gris-oscuro">{[r.zona, r.km && `${r.km} km`, r.tipo && TIPOS[r.tipo]].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="flex flex-wrap gap-2">
                {!r.publicada && <span className="rounded-full bg-superficie px-3 py-1 text-xs font-bold text-gris-oscuro">Oculta</span>}
                {!r.gpx_url && <span className="rounded-full border border-linea px-3 py-1 text-xs font-bold text-gris-oscuro">Sin GPX</span>}
                {(!r.dificultad || !r.trafico) && <span className="rounded-full border border-linea px-3 py-1 text-xs font-bold text-gris-oscuro">Sin valorar</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
