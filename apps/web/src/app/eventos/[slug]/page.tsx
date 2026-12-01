import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { Hero } from "@/components/web/hero";
import { TarjetaEvento } from "@/components/web/tarjeta-evento";
import { eventoPorSlug, eventosWeb, etiquetaTipo } from "@/lib/eventos";
import { fechaEvento, horaEvento, mesEvento } from "@/lib/fechas";

async function Ficha({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [e, { proximos, pasados }] = await Promise.all([eventoPorSlug(slug), eventosWeb()]);
  if (!e) notFound();

  const esTour = e.tipo === "tour";
  const fondo = esTour ? e.estilo?.color_fondo ?? "#0B0B0C" : "#FFFFFF";
  const acento = esTour ? e.estilo?.acento ?? "#00904F" : "#00904F";
  const hex = fondo.replace("#", "");
  const lum = (parseInt(hex.slice(0, 2), 16) * 299 + parseInt(hex.slice(2, 4), 16) * 587 + parseInt(hex.slice(4, 6), 16) * 114) / 1000;
  const oscuro = lum < 140;
  const datos = esTour
    ? [["Fechas", fechaEvento(e.fecha_inicio, e.fecha_fin)]]
    : ([
        ["Fecha", fechaEvento(e.fecha_inicio, e.fecha_fin)],
        e.lugar_salida && ["Salida", e.lugar_salida],
        ["Hora", horaEvento(e.fecha_inicio)],
        e.distancia_km && ["Distancia", `${e.distancia_km} km`],
      ].filter(Boolean) as string[][]);
  const ediciones = e.serie ? pasados.filter((p) => p.serie === e.serie && p.id !== e.id) : [];
  const mas = proximos.filter((p) => p.id !== e.id && (esTour ? p.tipo === "tour" : p.tipo !== "tour")).slice(0, 4);
  const esPasado = pasados.some((p) => p.id === e.id);

  return (
    <div style={{ background: fondo, color: oscuro ? "#FFFFFF" : "#0B0B0C" }}>
      <div className="relative">
        <Cabecera />
        <Hero imagen={e.hero_tipo === "imagen" ? e.hero_url ?? e.poster_url : e.poster_url} video={e.hero_tipo === "video" ? e.hero_url : null}>
          <div className="flex max-w-4xl flex-col gap-5">
            <span className="self-start rounded-full border border-blanco/80 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase">
              {etiquetaTipo(e.tipo)} · {mesEvento(e.fecha_inicio)}
            </span>
            <h1 className="titulo text-5xl md:text-[96px]">{e.titulo}</h1>
            {e.subtitulo && <p className="text-lg text-[#E4E6E8] md:text-xl">{e.subtitulo}</p>}
            {!esPasado && (
              <Link href="/admision" className="mt-2 self-start rounded-full px-8 py-4 font-bold text-blanco" style={{ background: acento }}>
                Solicitar plaza
              </Link>
            )}
          </div>
        </Hero>
      </div>

      <div className={`border-b ${oscuro ? "border-white/10" : "border-linea"}`}>
        <dl className="mx-auto flex max-w-[1440px] flex-wrap gap-x-14 gap-y-6 px-5 py-8 md:px-12">
          {datos.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className={`text-xs font-bold tracking-[0.14em] uppercase ${oscuro ? "text-gris" : "text-gris-oscuro"}`}>{k}</dt>
              <dd className="text-lg font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <main className="mx-auto flex max-w-[1440px] flex-col gap-20 px-5 py-16 md:px-12 md:py-24">
        {e.texto_destacado && (
          <p className="max-w-4xl text-2xl leading-snug font-medium whitespace-pre-line md:text-[32px]">{e.texto_destacado}</p>
        )}

        {(e.recorrido_titulo || e.recorrido_texto) && (
          <section className="relative -mx-5 overflow-hidden bg-negro px-5 py-20 text-blanco md:-mx-12 md:px-12 md:py-28">
            {e.recorrido_foto_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={e.recorrido_foto_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
            )}
            <div className="relative flex max-w-3xl flex-col gap-5">
              <span className="text-xs font-bold tracking-[0.16em]" style={{ color: acento }}>
                {esTour ? "EL RECORRIDO" : "LA RUTA"}
              </span>
              {e.recorrido_titulo && <h2 className="titulo text-4xl md:text-6xl">{e.recorrido_titulo}</h2>}
              {e.recorrido_texto && <p className="text-lg whitespace-pre-line text-[#E4E6E8]">{e.recorrido_texto}</p>}
            </div>
          </section>
        )}

        {ediciones.length > 0 && (
          <section className="flex flex-col gap-6">
            <h2 className="titulo text-3xl">Ediciones anteriores</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {ediciones.map((p) => (
                <TarjetaEvento key={p.id} e={p} pasado oscuro={oscuro} />
              ))}
            </div>
          </section>
        )}

        {mas.length > 0 && (
          <section className="flex flex-col gap-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="titulo text-3xl">{esTour ? "Más tours" : "Más eventos"}</h2>
              <Link href="/eventos" className="font-bold" style={{ color: oscuro ? "#FFFFFF" : "#008549" }}>
                Ver eventos
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {mas.map((p) => (
                <TarjetaEvento key={p.id} e={p} oscuro={oscuro} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function PaginaEvento({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <Suspense fallback={<div className="min-h-screen bg-negro" />}>
        <Ficha params={params} />
      </Suspense>
      <Pie />
    </>
  );
}
