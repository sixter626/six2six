import { Suspense } from "react";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { eventosWeb, etiquetaTipo, type Evento } from "@/lib/eventos";
import { fechaEvento, mesEvento } from "@/lib/fechas";
import { ListadoEventos, type EventoLista } from "./listado";
import { Destacado } from "@/components/web/destacado";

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
  return <Destacado e={e} sello={sello} meta={meta} />;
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
