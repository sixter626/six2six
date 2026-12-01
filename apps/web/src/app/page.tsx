import Link from "next/link";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { Hero } from "@/components/web/hero";
import { TarjetaEvento } from "@/components/web/tarjeta-evento";
import { eventosWeb, etiquetaTipo } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";

export default async function Home() {
  const { proximos, pasados } = await eventosWeb();
  const destacado = proximos.find((e) => e.tipo === "tour") ?? proximos[0];

  return (
    <>
      <div className="relative">
        <Cabecera />
        {destacado ? (
          <Hero imagen={destacado.hero_tipo === "imagen" ? destacado.hero_url ?? destacado.poster_url : destacado.poster_url} video={destacado.hero_tipo === "video" ? destacado.hero_url : null}>
            <div className="flex max-w-4xl flex-col gap-5">
              <span className="self-start rounded-full border border-blanco/80 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase">
                {etiquetaTipo(destacado.tipo)} · {fechaEvento(destacado.fecha_inicio, destacado.fecha_fin)}
              </span>
              <h1 className="titulo text-5xl md:text-[88px]">{destacado.titulo}</h1>
              {destacado.subtitulo && <p className="text-lg text-[#E4E6E8] md:text-xl">{destacado.subtitulo}</p>}
              <Link href={`/eventos/${destacado.slug}`} className="mt-2 self-start rounded-full bg-verde px-8 py-4 font-bold text-blanco">
                Ver evento
              </Link>
            </div>
          </Hero>
        ) : (
          <Hero>
            <h1 className="titulo max-w-4xl text-5xl md:text-[88px]">Conducir los mejores coches por las mejores carreteras</h1>
          </Hero>
        )}
      </div>

      <main>
        {proximos.length > 0 && (
          <section className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-16 md:px-12 md:py-20">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="titulo text-3xl md:text-4xl">Próximos eventos</h2>
              <Link href="/eventos" className="font-bold text-verde-texto">
                Ver todos
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {proximos.slice(0, 8).map((e) => (
                <TarjetaEvento key={e.id} e={e} />
              ))}
            </div>
          </section>
        )}

        <section className="relative bg-negro px-5 py-20 text-blanco md:px-12 md:py-28">
          <div className="mx-auto flex max-w-3xl flex-col items-start gap-5">
            <span className="text-xs font-bold tracking-[0.16em] text-verde">HAZTE SIXTER</span>
            <h2 className="titulo text-4xl md:text-6xl">Una comunidad que se elige</h2>
            <p className="text-lg text-gris">
              Cada candidatura se estudia de forma personal. Los miembros acceden a todos los eventos, la app y las ventajas de los partners.
            </p>
            <Link href="/admision" className="mt-2 rounded-full bg-verde px-8 py-4 font-bold">
              Solicitar admisión
            </Link>
          </div>
        </section>

        {pasados.length > 0 && (
          <section className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-16 md:px-12 md:py-20">
            <h2 className="titulo text-3xl md:text-4xl">Eventos recientes</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {pasados.slice(0, 4).map((e) => (
                <TarjetaEvento key={e.id} e={e} pasado />
              ))}
            </div>
          </section>
        )}
      </main>
      <Pie />
    </>
  );
}
