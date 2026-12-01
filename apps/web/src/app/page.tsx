import Link from "next/link";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { Hero } from "@/components/web/hero";
import { TarjetaEvento } from "@/components/web/tarjeta-evento";
import { eventosWeb, etiquetaTipo } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";
import { postsWeb, sponsorsWeb } from "@/lib/contenido";
import { TarjetaNews } from "@/components/web/tarjeta-news";

export default async function Home() {
  const [{ proximos, pasados }, posts, sponsors] = await Promise.all([eventosWeb(), postsWeb(), sponsorsWeb()]);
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
        {sponsors.length > 0 && (
          <section aria-label="Sponsors" className="border-b border-linea">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-14 gap-y-4 px-5 py-8 md:px-12">
              {sponsors.slice(0, 8).map((sp) =>
                sp.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={sp.id} src={sp.logo_url} alt={sp.nombre} className="max-h-10 w-auto opacity-70" />
                ) : (
                  <span key={sp.id} className={`titulo ${sp.nivel === "main" ? "text-2xl" : "text-lg text-gris-oscuro"}`}>
                    {sp.nombre}
                  </span>
                ),
              )}
            </div>
          </section>
        )}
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
            <Link href="/membership" className="mt-2 rounded-full bg-verde px-8 py-4 font-bold">
              Hazte miembro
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
        {posts.length > 0 && (
          <section className="bg-negro text-blanco">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-16 md:px-12 md:py-20">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="titulo text-3xl md:text-4xl">Sixter News</h2>
                <Link href="/news" className="font-bold text-verde">
                  Todas las noticias
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {posts.slice(0, 4).map((p) => (
                  <TarjetaNews key={p.id} p={p} oscuro />
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 md:grid-cols-2 md:px-12">
          <div className="flex flex-col gap-5">
            <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">DESDE 2006</span>
            <h2 className="titulo text-4xl md:text-5xl">20 años y 15 Europe Tours</h2>
            <p className="text-lg text-gris-oscuro">
              Dos décadas buscando un reto nuevo cada temporada para que los Sixters disfruten de la conducción como el primer día.
            </p>
            <Link href="/historia" className="self-start rounded-full border border-negro px-6 py-3 font-bold">
              Nuestra historia
            </Link>
          </div>
          <dl className="grid grid-cols-2 content-center gap-8">
            {[
              ["+4.500", "Sixters en la comunidad"],
              ["20", "años de eventos"],
              ["15", "ediciones del Europe Tour"],
              ["+500", "Sixters en la salida del ET"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="titulo text-5xl">{v}</dt>
                <dd className="text-gris-oscuro">{l}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <Pie />
    </>
  );
}
