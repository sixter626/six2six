import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { Hero } from "@/components/web/hero";
import { TarjetaEvento } from "@/components/web/tarjeta-evento";
import Image from "next/image";
import { eventoPorSlug, eventosWeb, etiquetaTipo, highlightsDe } from "@/lib/eventos";
import { ajustesHome } from "@/lib/home";
import { fechaEvento, horaEvento, mesEvento } from "@/lib/fechas";

async function Ficha({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [e, { proximos, pasados }] = await Promise.all([eventoPorSlug(slug), eventosWeb()]);
  if (!e) notFound();
  const [highlights, ajustes] = await Promise.all([highlightsDe(e.id), ajustesHome()]);
  const app = { ios: ajustes.app?.ios || "/membership", android: ajustes.app?.android || "/membership" };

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
  // Ediciones anteriores: las 6 más recientes de la misma serie
  const ediciones = e.serie ? pasados.filter((p) => p.serie === e.serie && p.id !== e.id).slice(0, 6) : [];
  // Más eventos: los próximos, rutas y tours juntos, por fecha
  const mas = proximos.filter((p) => p.id !== e.id).slice(0, 5);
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
        <dl className="flex flex-wrap gap-x-14 gap-y-6 px-5 py-8 md:px-10">
          {datos.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className={`text-xs font-bold tracking-[0.14em] uppercase ${oscuro ? "text-gris" : "text-gris-oscuro"}`}>{k}</dt>
              <dd className="text-lg font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <main className="flex flex-col gap-20 px-5 py-16 md:px-10 md:py-24">
        {e.texto_destacado && (
          <p className="max-w-[1165px] text-2xl leading-snug font-medium whitespace-pre-line md:text-[32px]">{e.texto_destacado}</p>
        )}

        {highlights.length > 0 && (
          <section className="flex flex-col gap-[18px]">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="titulo text-[30px]">Highlights</h2>
              <span className={`text-sm ${oscuro ? "text-gris" : "text-gris-oscuro"}`}>Desliza para ver más</span>
            </div>
            <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:-mx-10 md:scroll-px-10 md:px-10">
              {highlights.map((h) => (
                <div key={h.id} className="relative flex aspect-[3/4] w-[260px] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[10px] bg-[#1F2124] md:w-[300px]">
                  {h.foto_url && (
                    <Image src={h.foto_url} alt="" fill sizes="300px" unoptimized={!h.foto_url.includes(".supabase.co/")} className="object-cover" />
                  )}
                  <div className="relative flex flex-col gap-1.5 bg-gradient-to-b from-black/0 to-black/75 px-5 pt-16 pb-[22px]">
                    {h.etiqueta && (
                      <span className="text-[11px] font-bold tracking-[0.12em] text-blanco">{h.etiqueta}</span>
                    )}
                    <span className="text-[22px] leading-tight font-extrabold text-blanco">{h.titulo}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {(e.recorrido_titulo || e.recorrido_texto) && (
          <section className="relative flex min-h-[560px] items-end overflow-hidden rounded-[10px] bg-[#2A2C2F] px-6 py-10 text-blanco md:min-h-[760px] md:items-center md:px-14 md:py-24">
            {e.recorrido_foto_url && /\.(mp4|webm|mov)$/i.test(e.recorrido_foto_url) ? (
              <video src={e.recorrido_foto_url} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
            ) : e.recorrido_foto_url ? (
              <Image src={e.recorrido_foto_url} alt="" fill sizes="100vw" unoptimized={!e.recorrido_foto_url.includes(".supabase.co/")} className="object-cover" />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 md:bg-gradient-to-r md:from-black/75 md:via-black/45 md:to-black/15" />
            <div className="relative flex max-w-[600px] flex-col gap-5">
              <span className="text-xs font-bold tracking-[0.16em]" style={{ color: acento }}>
                {esTour ? "EL RECORRIDO" : "LA RUTA"}
              </span>
              {e.recorrido_titulo && <h2 className="titulo text-4xl md:text-6xl">{e.recorrido_titulo}</h2>}
              {e.recorrido_texto && <p className="text-lg whitespace-pre-line text-[#E4E6E8]">{e.recorrido_texto}</p>}
            </div>
          </section>
        )}

        {!esTour && (e.salida_nombre || e.comida_nombre) && (
          <section className="grid gap-4 md:grid-cols-2">
            {[
              { eti: "LA SALIDA", nombre: e.salida_nombre, texto: e.salida_texto, media: e.salida_media_url },
              { eti: "LA COMIDA", nombre: e.comida_nombre, texto: e.comida_texto, media: e.comida_media_url },
            ]
              .filter((c) => c.nombre)
              .map((c) => (
                <div key={c.eti} className="relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-[10px] bg-[#1F2124] text-blanco">
                  {c.media && /\.(mp4|webm|mov)$/i.test(c.media) ? (
                    <video src={c.media} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
                  ) : c.media ? (
                    <Image src={c.media} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" unoptimized={!c.media.includes(".supabase.co/")} className="object-cover" />
                  ) : null}
                  <div className="relative flex flex-col gap-2 bg-gradient-to-b from-black/0 to-black/75 px-6 pt-24 pb-7 md:px-8 md:pb-9">
                    <span className="text-xs font-bold tracking-[0.16em]">{c.eti}</span>
                    <span className="titulo text-3xl leading-none md:text-[40px]">{c.nombre}</span>
                    {c.texto && <p className="max-w-[520px] text-[15px] leading-relaxed whitespace-pre-line text-[#E4E6E8] md:text-base">{c.texto}</p>}
                  </div>
                </div>
              ))}
          </section>
        )}

        {/* CÓMO INSCRIBIRSE · mismo bloque en todas las rutas y tours */}
        {!esPasado && (
          <section className={`flex flex-col gap-10 rounded-[10px] bg-[#1A1B1D] px-6 py-10 text-blanco md:px-12 md:py-14 ${oscuro ? "border border-white/15" : ""}`}>
            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold tracking-[0.16em] text-gris">INSCRIPCIÓN</span>
              <h2 className="titulo text-3xl md:text-[40px]">Cómo inscribirse</h2>
              <p className="max-w-[720px] text-base leading-relaxed text-[#C4C7CA] md:text-[17px]">Los eventos son exclusivos para Miembros.</p>
            </div>
            {[
              {
                titulo: "Si es la primera vez que participas",
                pasos: [
                  ["Solicita tu Alta", "Rellena la solicitud de admisión. El equipo la revisa y te contacta."],
                  ["Activa tu Membership Anual", "Si se aprueba, recibes la invitación a la app y activas tu Membership Anual."],
                  ["Inscríbete desde la app", "Elige tu tarifa y paga el ticket del evento. Recibirás la factura, el roadbook y el grupo del evento."],
                ],
                pie: (
                  <Link href="/admision" className="self-start rounded-full px-7 py-3.5 text-[15px] font-bold text-blanco" style={{ background: acento }}>
                    Solicitar plaza
                  </Link>
                ),
              },
              {
                titulo: "Si ya eres Miembro",
                pasos: [
                  ["Descarga la app", "Entra con el email con el que te diste de alta."],
                  ["Membership Anual activa", "Comprueba en la app que tu Membership Anual está al día."],
                  ["Reserva tu plaza", "Abre el evento en la app, pulsa Inscríbete y paga el ticket."],
                ],
                pie: (
                  <div className="flex flex-wrap gap-3">
                    <a href={app.ios} target="_blank" rel="noopener" aria-label="Descargar en el App Store">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/tiendas/app-store.png" alt="Descargar en el App Store" className="h-11 w-auto" />
                    </a>
                    <a href={app.android} target="_blank" rel="noopener" aria-label="Disponible en Google Play">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/tiendas/google-play.png" alt="Disponible en Google Play" className="h-11 w-auto" />
                    </a>
                  </div>
                ),
              },
            ].map((parte) => (
              <div key={parte.titulo} className="flex flex-col gap-6 border-t border-white/15 pt-8">
                <h3 className="text-xl font-bold md:text-2xl">{parte.titulo}</h3>
                <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
                  {parte.pasos.map(([t, d], n) => (
                    <li key={t} className="flex flex-col gap-2.5">
                      <span className="titulo text-[28px] leading-none" style={{ color: acento }}>
                        {String(n + 1).padStart(2, "0")}
                      </span>
                      <span className="text-lg font-bold">{t}</span>
                      <span className="text-[15px] leading-relaxed text-[#C4C7CA]">{d}</span>
                    </li>
                  ))}
                </ol>
                {parte.pie}
              </div>
            ))}
          </section>
        )}

        {ediciones.length > 0 && (
          <section className="flex flex-col gap-6">
            <h2 className="titulo text-3xl">Ediciones anteriores</h2>
            {/* Escritorio: una fila de 6. Móvil: deslizar en horizontal */}
            <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:px-0 md:pb-0">
              {ediciones.map((p) => (
                <div key={p.id} className="w-[44vw] max-w-[220px] shrink-0 snap-start md:w-auto md:max-w-none">
                  <TarjetaEvento e={p} pasado oscuro={oscuro} />
                </div>
              ))}
            </div>
          </section>
        )}

        {mas.length > 0 && (
          <section className="flex flex-col gap-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="titulo text-3xl">Más eventos</h2>
              <Link href="/eventos" className="font-bold" style={{ color: oscuro ? "#FFFFFF" : "#008549" }}>
                Ver eventos
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-5">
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
