import { Suspense } from "react";
import Link from "next/link";
import { eventosApp, exigirMiembro } from "@/lib/app";
import { etiquetaTipo } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";
import { TarjetaEvento } from "@/components/web/tarjeta-evento";
import { PANTALLA, SECCION } from "@/components/app/estilos";

export const metadata = { title: "Eventos · SIX2SIX" };

const FILTROS: [string, string][] = [
  ["", "Todos"],
  ["mis", "Mis eventos"],
  ["ruta", "Rutas"],
  ["tour", "Tours"],
  ["trackday", "Trackdays"],
  ["gala", "Galas"],
];

type Busqueda = Promise<{ tipo?: string; pasados?: string }>;

async function Eventos({ searchParams }: { searchParams: Busqueda }) {
  const { tipo = "", pasados: verPasados } = await searchParams;
  const { supabase, perfil } = await exigirMiembro();
  const [{ proximos, pasados }, { data: inscripciones }] = await Promise.all([
    eventosApp(supabase),
    supabase.from("inscripciones").select("evento_id, estado").eq("perfil_id", perfil.id).neq("estado", "cancelada"),
  ]);
  const mios = new Map((inscripciones ?? []).map((i) => [i.evento_id as string, i.estado as string]));
  const filtrar = (e: (typeof proximos)[number]) => (tipo === "mis" ? mios.has(e.id) : !tipo || e.tipo === tipo);
  const prox = proximos.filter(filtrar);
  const pas = pasados.filter(filtrar);
  const cuantos = Math.max(12, Number(verPasados) || 12);
  const destacado = proximos[0];

  return (
    <>
      {destacado && !tipo && (
        <Link href={`/app/eventos/${destacado.slug}`} className="relative flex min-h-[460px] flex-col justify-end overflow-hidden bg-[#1F2124]">
          {/* Imagen destacada = la del hero del evento (foto o vídeo), no el póster */}
          {destacado.hero_tipo === "video" && destacado.hero_url ? (
            <video src={destacado.hero_url} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            (destacado.hero_url || destacado.poster_url) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={destacado.hero_url ?? destacado.poster_url!} alt="" className="absolute inset-0 h-full w-full object-cover" />
            )
          )}
          <span className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/0 to-negro" />
          <span className="relative flex flex-col gap-3 px-5 pb-6">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#E4E6E8] uppercase">
              Próximo {etiquetaTipo(destacado.tipo)} · {fechaEvento(destacado.fecha_inicio, destacado.fecha_fin)}
            </span>
            <span className="titulo text-[40px] leading-none">{destacado.titulo}</span>
            <span className="mt-1 self-start rounded-full bg-blanco px-6 py-3 text-sm font-bold text-negro">Ver evento</span>
          </span>
        </Link>
      )}

      <div className="sticky top-0 z-20 border-b border-white/[0.08] bg-negro/95 px-5 pt-[max(env(safe-area-inset-top),16px)] pb-3 backdrop-blur">
        <h1 className="titulo text-[26px] leading-none">Eventos</h1>
        <div role="group" aria-label="Tipo de evento" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          {FILTROS.map(([v, t]) => (
            <Link
              key={t}
              href={v ? `/app/eventos?tipo=${v}` : "/app/eventos"}
              aria-current={tipo === v ? "true" : undefined}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-semibold ${tipo === v ? "border-blanco bg-blanco text-negro" : "border-white/20 text-[#B4B8BC]"}`}
            >
              {t}
            </Link>
          ))}
        </div>
      </div>

      <section className="flex flex-col gap-4 px-5 pt-6">
        <div className="flex items-baseline justify-between">
          <h2 className={SECCION}>Próximos eventos</h2>
          <span className="text-[13px] text-gris">{prox.length}</span>
        </div>
        {prox.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8">
            {prox.map((e) => (
              <div key={e.id} className="relative">
                <TarjetaEvento e={e} oscuro base="/app/eventos" />
                {mios.has(e.id) && (
                  <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-verde px-2 py-0.5 text-[10px] font-bold tracking-[0.08em]">
                    {mios.get(e.id) === "lista_espera" ? "LISTA DE ESPERA" : "INSCRITO"}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-[10px] border border-white/[0.08] bg-superficie-oscura p-4 text-[13px] text-[#B4B8BC]">
            {tipo === "mis" ? "Aún no tienes inscripciones en próximos eventos." : "No hay próximos eventos de este tipo publicados. Te avisaremos en cuanto se publiquen."}
          </p>
        )}
      </section>

      {pas.length > 0 && (
        <section className="flex flex-col gap-4 px-5 pt-10">
          <div className="flex items-baseline justify-between">
            <h2 className={SECCION}>Eventos pasados</h2>
            <span className="text-[13px] text-gris">{pas.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8">
            {pas.slice(0, cuantos).map((e) => (
              <TarjetaEvento key={e.id} e={e} pasado oscuro base="/app/eventos" />
            ))}
          </div>
          {pas.length > cuantos && (
            <Link
              href={`/app/eventos?${new URLSearchParams({ ...(tipo ? { tipo } : {}), pasados: String(cuantos + 12) })}`}
              scroll={false}
              className="mt-2 flex h-12 items-center justify-center rounded-full border border-white/25 text-sm font-semibold"
            >
              Ver más eventos pasados
            </Link>
          )}
        </section>
      )}
    </>
  );
}

export default function PaginaEventos({ searchParams }: { searchParams: Busqueda }) {
  return (
    <main className={PANTALLA}>
      <Suspense fallback={null}>
        <Eventos searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
