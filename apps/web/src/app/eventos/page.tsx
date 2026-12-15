import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { eventosWeb, etiquetaTipo, type Evento } from "@/lib/eventos";
import { fechaEvento, mesEvento } from "@/lib/fechas";
import { ListadoEventos, type EventoLista } from "./listado";

// Página "Eventos": fiel al canvas "SIX2SIX — Web pública" (Calendario / CalendarioMovil).
export const metadata = { title: "Eventos · SIX2SIX" };

const DIA = 24 * 60 * 60 * 1000;
const fotoDestacada = (e: Evento) =>
  e.hero_tipo === "imagen" ? e.hero_url : null;

function aLista(e: Evento, pasado: boolean): EventoLista {
  return {
    id: e.id,
    slug: e.slug,
    nombre: e.titulo,
    tipo: e.tipo,
    etiqueta: etiquetaTipo(e.tipo).toUpperCase(),
    fecha: fechaEvento(e.fecha_inicio, e.fecha_fin),
    // Próximos: el póster vertical. Pasados: siempre la foto destacada, a todo color.
    foto: pasado
      ? (fotoDestacada(e) ?? e.poster_url)
      : (e.poster_url ?? fotoDestacada(e)),
  };
}

// Hero: el próximo tour; si no hay, el próximo evento.
function Hero({ e }: { e: Evento | undefined }) {
  if (!e) {
    return (
      <section className="relative flex h-[420px] items-end bg-negro md:h-[520px]">
        <Cabecera />
        <div className="w-full px-5 pb-10 md:px-10 md:pb-16">
          <h1 className="titulo text-[34px] leading-[0.9] md:text-[88px]">
            Eventos
          </h1>
        </div>
      </section>
    );
  }
  const foto = fotoDestacada(e) ?? e.poster_url;
  const video = e.hero_tipo === "video" ? e.hero_url : null;
  const dias = e.fecha_fin
    ? Math.round(
        (new Date(e.fecha_fin).getTime() - new Date(e.fecha_inicio).getTime()) /
          DIA,
      ) + 1
    : 1;
  const sello =
    {
      tour: "PRÓXIMO TOUR",
      ruta: "PRÓXIMA RUTA",
      trackday: "PRÓXIMO TRACKDAY",
      gala: "PRÓXIMA GALA",
    }[e.tipo as string] ?? "PRÓXIMO EVENTO";
  const meta = [
    mesEvento(e.fecha_inicio),
    dias > 1 ? `${dias} días` : null,
    e.subtitulo ?? e.lugar_salida,
  ]
    .filter(Boolean)
    .join(" · ");
  // Próximo evento en una card (no a sangre), con los mismos márgenes que el resto de la página
  return (
    <section className="bg-negro text-blanco">
      <Cabecera solida />
      <div className="px-5 md:px-10">
        <div className="relative flex h-[480px] items-end overflow-hidden rounded-[10px] bg-[#1F2124] md:h-[560px]">
          {/* Igual que el hero de la ficha: vídeo si el evento tiene vídeo de cabecera; si no, la foto */}
          {video ? (
            <video
              src={video}
              poster={foto ?? undefined}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            foto && (
              <Image
                src={foto}
                alt=""
                fill
                priority
                sizes="100vw"
                unoptimized={!foto.includes(".supabase.co/")}
                className="object-cover"
              />
            )
          )}
          <div className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-b from-black/0 to-black/80" />
          <div className="relative flex w-full flex-wrap items-end justify-between gap-8 px-6 pb-7 md:px-12 md:pb-12">
            <div className="flex max-w-[760px] flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-verde px-3 py-1.5 text-xs font-bold tracking-[0.14em]">
                  {sello}
                </span>
                <span className="text-sm font-semibold text-[#D7DADD]">
                  {meta}
                </span>
              </div>
              <h1 className="titulo text-[34px] leading-[0.9] md:text-[88px]">
                {e.titulo}
              </h1>
            </div>
            <Link
              href={`/eventos/${e.slug}`}
              className="flex h-[52px] items-center rounded-full bg-blanco px-7 text-[15px] font-bold text-negro"
            >
              Ver evento
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

async function Contenido({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const [{ tipo }, { proximos, pasados }] = await Promise.all([
    searchParams,
    eventosWeb(),
  ]);
  return (
    <ListadoEventos
      inicial={tipo ?? "todos"}
      proximos={proximos.map((e) => aLista(e, false))}
      pasados={pasados.map((e) => aLista(e, true))}
    />
  );
}

export default async function Eventos({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { proximos } = await eventosWeb();
  const destacado = proximos.find((e) => e.tipo === "tour") ?? proximos[0];
  return (
    <div className="min-h-screen bg-negro text-blanco">
      <Hero e={destacado} />
      <Suspense
        fallback={
          <p className="px-5 py-10 text-gris md:px-10">Cargando eventos…</p>
        }
      >
        <Contenido searchParams={searchParams} />
      </Suspense>
      <Pie />
    </div>
  );
}
