import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecera } from "@/components/web/cabecera";
import { BarraApp } from "@/components/app/barra";
import { Hero } from "@/components/web/hero";
import { TarjetaEvento } from "@/components/web/tarjeta-evento";
import Image from "next/image";
import { eventoPorSlug, eventosWeb, etiquetaTipo, highlightsDe, contenidoTour, idYouTube } from "@/lib/eventos";
import { VideosYouTube } from "@/components/web/videos-youtube";
import { ajustesHome } from "@/lib/home";
import { fechaEvento, horaEvento, mesEvento } from "@/lib/fechas";
import { coloresFicha, cssFicha, urlsFuentes, type EstiloFicha } from "@/lib/estilo-ficha";

// Ficha de evento: la misma plantilla en la web y en la app de miembros.
// Solo cambia el marco (cabecera de la web o barra de la app) y el CTA:
// "Solicitar plaza" en la web, "Inscríbete" en la app.
export async function FichaEvento({ slug, app = false }: { slug: string; app?: boolean }) {
  const base = app ? "/app/eventos" : "/eventos";
  const [e, { proximos, pasados }] = await Promise.all([eventoPorSlug(slug), eventosWeb()]);
  if (!e) notFound();
  const [highlights, ajustes, tour] = await Promise.all([
    highlightsDe(e.id),
    ajustesHome(),
    e.tipo === "tour" ? contenidoTour(e.id) : Promise.resolve(null),
  ]);
  const tiendas = { ios: ajustes.app?.ios || "/membership", android: ajustes.app?.android || "/membership" };

  const esTour = e.tipo === "tour";
  // Estilo editable solo en los tours (colores y tipografías); las rutas van en blanco con la marca
  const estilo = esTour ? ((e.estilo ?? null) as EstiloFicha | null) : null;
  const { fondo, acento, oscuro, texto } = coloresFicha(estilo, esTour ? "#0B0B0C" : "#FFFFFF");
  const suave = "t-suave";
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
    <div id="ficha" style={{ background: fondo, color: texto }}>
      {urlsFuentes(estilo).map((u) => (
        <link key={u} rel="stylesheet" href={u} />
      ))}
      <style>{cssFicha(estilo, "#ficha", esTour ? "#0B0B0C" : "#FFFFFF")}</style>
      <div className="relative">
        {app ? <BarraApp atras="/app/eventos" sobreFoto /> : <Cabecera />}
        <Hero imagen={e.hero_tipo === "imagen" ? e.hero_url ?? e.poster_url : e.poster_url} video={e.hero_tipo === "video" ? e.hero_url : null}>
          <div data-bloque="hero" className="flex max-w-4xl flex-col gap-5">
            <span className="self-start rounded-full border border-blanco/80 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase">
              {etiquetaTipo(e.tipo)} · {mesEvento(e.fecha_inicio)}
            </span>
            <h1 className="titulo text-5xl md:text-[96px]">{e.titulo}</h1>
            {e.subtitulo && <p className="t-bloque text-lg text-[#E4E6E8] md:text-xl">{e.subtitulo}</p>}
            {!esPasado && (
              <Link
                href={app ? `/app/eventos/${e.slug}/inscripcion` : "/admision"}
                className="mt-2 self-start rounded-full px-8 py-4 font-bold text-blanco"
                style={{ background: acento }}
              >
                {app ? "Inscríbete" : "Solicitar plaza"}
              </Link>
            )}
          </div>
        </Hero>
      </div>

      <div className={`border-b ${oscuro ? "border-white/10" : "border-linea"}`}>
        <dl className="flex flex-wrap gap-x-14 gap-y-6 px-5 py-8 md:px-10">
          {datos.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className="t-suave text-xs font-bold tracking-[0.14em] uppercase">{k}</dt>
              <dd className="text-lg font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <main className="flex flex-col gap-20 px-5 py-16 md:px-10 md:py-24">
        {e.texto_destacado && (
          <p data-bloque="destacado" className="t-bloque max-w-[1165px] text-2xl leading-snug font-medium whitespace-pre-line md:text-[32px]">{e.texto_destacado}</p>
        )}

        {/* TOUR · CIFRAS */}
        {tour && tour.cifras.length > 0 && (
          <section data-bloque="cifras" className="grid grid-cols-2 gap-x-4 md:grid-cols-5">
            {tour.cifras.map((c) => (
              <div key={c.id} className="flex flex-col gap-1.5 border-t-2 py-6" style={{ borderColor: texto }}>
                <span className="titulo text-[40px] leading-none normal-case md:text-[56px]">{c.valor}</span>
                <span className={`t-bloque text-sm ${suave}`}>{c.etiqueta}</span>
              </div>
            ))}
          </section>
        )}

        {highlights.length > 0 && (
          <section data-bloque="highlights" className="flex flex-col gap-[18px]">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="titulo text-[30px]">Highlights</h2>
              <span className="t-suave text-sm">Desliza para ver más</span>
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

        {/* TOUR · EL RECORRIDO (mapa + etapas, sin cuadro de fondo) */}
        {esTour && tour && (tour.etapas.length > 0 || e.recorrido_foto_url || e.recorrido_texto) && (
          <section data-bloque="recorrido" className="flex flex-col gap-[18px]">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="titulo text-[30px]">{e.recorrido_titulo || "El recorrido"}</h2>
              {tour.etapas.length > 0 && (
                <span className={`text-sm ${suave}`}>
                  {tour.etapas.length} etapas
                  {tour.etapas.some((x) => x.km) ? ` · ${tour.etapas.reduce((n, x) => n + (x.km ?? 0), 0).toLocaleString("es-ES")} km` : ""}
                </span>
              )}
            </div>
            {e.recorrido_texto && <p className={`t-bloque max-w-[760px] text-lg leading-relaxed whitespace-pre-line ${suave}`}>{e.recorrido_texto}</p>}
            <div className="flex flex-col gap-8">
              {e.recorrido_foto_url && (
                <div className="relative h-[240px] overflow-hidden rounded-[10px] bg-[#DADDE0] md:h-[360px]">
                  <Media url={e.recorrido_foto_url} sizes="100vw" contener />
                </div>
              )}
              {tour.etapas.length > 0 && (
                <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
                  <ol className="relative grid min-w-[640px] gap-3" style={{ gridTemplateColumns: `repeat(${tour.etapas.length}, minmax(0, 1fr))` }}>
                    <span aria-hidden="true" className="absolute top-2.5 h-0.5" style={{ left: `${50 / tour.etapas.length}%`, right: `${50 / tour.etapas.length}%`, background: acento }} />
                    {tour.etapas.map((x) => (
                      <li key={x.id} className="relative flex flex-col items-center gap-2.5 text-center">
                        <span className="h-[22px] w-[22px] rounded-full border-[3px]" style={{ borderColor: acento, background: fondo }} />
                        <span className="text-[11px] font-bold tracking-[0.12em]" data-acento style={{ color: acento }}>
                          DÍA {x.dia}
                        </span>
                        <span className="text-lg font-extrabold">{x.destino}</span>
                        <span className={`text-[13px] leading-snug ${suave}`}>
                          {[x.origen && `Desde ${x.origen}`, x.km && `${x.km.toLocaleString("es-ES")} km`].filter(Boolean).join(" · ")}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TOUR · HOTELES, EN UNA CARD ANCHA */}
        {tour && tour.hoteles.length > 0 && (
          <section data-bloque="hoteles" className="relative flex min-h-[560px] flex-col justify-end overflow-hidden rounded-[10px] bg-[#2A2C2F] text-blanco md:min-h-[760px]">
            {e.hoteles_media_url && <Media url={e.hoteles_media_url} sizes="100vw" />}
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 to-black/80" />
            <div className="relative flex flex-col gap-10 px-6 pt-28 pb-8 md:px-14 md:pt-32 md:pb-14">
              <div className="flex max-w-[620px] flex-col gap-4">
                <span className="text-xs font-bold tracking-[0.14em]" data-acento style={{ color: acento }}>
                  HOTELES
                </span>
                <h2 className="titulo text-4xl leading-[0.95] md:text-6xl">{e.hoteles_titulo || "Dónde dormimos"}</h2>
                {e.hoteles_texto && <p className="t-bloque text-[17px] leading-relaxed whitespace-pre-line text-[#E4E6E8]">{e.hoteles_texto}</p>}
              </div>
              <div className="-mx-6 flex snap-x gap-4 overflow-x-auto px-6 pb-2 md:-mx-14 md:px-14">
                {tour.hoteles.map((h) => {
                  const tarjeta = (
                    <>
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-white/15">{h.foto_url && <Media url={h.foto_url} sizes="300px" />}</div>
                      <span className="text-[17px] font-bold">{h.nombre}</span>
                      {(h.ciudad || h.texto) && <span className="text-[13px] text-[#C9CCCF]">{h.ciudad || h.texto}</span>}
                    </>
                  );
                  return h.web_url ? (
                    <a key={h.id} href={h.web_url} target="_blank" rel="noopener" className="flex w-[260px] shrink-0 snap-start flex-col gap-2.5 md:w-[300px]">
                      {tarjeta}
                    </a>
                  ) : (
                    <div key={h.id} className="flex w-[260px] shrink-0 snap-start flex-col gap-2.5 md:w-[300px]">
                      {tarjeta}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* TOUR · EN VÍDEO (YouTube dentro de la página) */}
        {tour && tour.videos.some((v) => idYouTube(v.url)) && (
          <section data-bloque="videos" className="flex flex-col gap-[18px]">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="titulo text-[30px]">En vídeo</h2>
              <span className={`text-sm ${suave}`}>Ediciones anteriores · 6TO6TV</span>
            </div>
            {(() => {
              const vids = tour.videos.map((v) => ({ ...v, yt: idYouTube(v.url) })).filter((v) => v.yt);
              const [principal, ...resto] = vids;
              return (
                <>
                  <a
                    href={principal.url}
                    data-youtube={principal.yt!}
                    aria-label={principal.titulo ?? "Vídeo"}
                    className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[10px] bg-[#1F2124] text-blanco"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${principal.yt}/hqdefault.jpg`} alt="" className="absolute inset-0 h-full w-full scale-[1.08] object-cover" />
                    <span className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/10 to-black/70" />
                    <span className="relative flex h-20 w-20 items-center justify-center rounded-full md:h-24 md:w-24" style={{ background: acento }}>
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true"><path d="M8 5l12 7-12 7z" /></svg>
                    </span>
                    {principal.titulo && <span className="absolute right-6 bottom-6 left-6 text-xl font-extrabold md:right-8 md:bottom-7 md:left-8 md:text-[26px]">{principal.titulo}</span>}
                  </a>
                  {resto.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {resto.map((v) => (
                        <div key={v.id} className="flex flex-col gap-2">
                          <a href={v.url} data-youtube={v.yt!} aria-label={v.titulo ?? "Vídeo"} className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[10px] bg-[#2A2C2F]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`https://i.ytimg.com/vi/${v.yt}/hqdefault.jpg`} alt="" className="absolute inset-0 h-full w-full scale-[1.08] object-cover" />
                            <svg className="relative" width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true"><path d="M8 5l12 7-12 7z" /></svg>
                          </a>
                          {v.titulo && <span className="text-[15px] font-bold">{v.titulo}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  <VideosYouTube />
                </>
              );
            })()}
          </section>
        )}

        {!esTour && (e.recorrido_titulo || e.recorrido_texto) && (
          <section className="relative flex min-h-[560px] items-end overflow-hidden rounded-[10px] bg-[#2A2C2F] px-6 py-10 text-blanco md:min-h-[760px] md:items-center md:px-14 md:py-24">
            {e.recorrido_foto_url && /\.(mp4|webm|mov)$/i.test(e.recorrido_foto_url) ? (
              <video src={e.recorrido_foto_url} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
            ) : e.recorrido_foto_url ? (
              <Image src={e.recorrido_foto_url} alt="" fill sizes="100vw" unoptimized={!e.recorrido_foto_url.includes(".supabase.co/")} className="object-cover" />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 md:bg-gradient-to-r md:from-black/75 md:via-black/45 md:to-black/15" />
            <div className="relative flex max-w-[600px] flex-col gap-5">
              <span className="text-xs font-bold tracking-[0.16em]" data-acento style={{ color: acento }}>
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

        {ediciones.length > 0 && (
          <section className="flex flex-col gap-6">
            <h2 className="titulo text-3xl">Ediciones anteriores</h2>
            {/* Escritorio: una fila de 6. Móvil: deslizar en horizontal */}
            <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:px-0 md:pb-0">
              {ediciones.map((p) => (
                <div key={p.id} className="w-[44vw] max-w-[220px] shrink-0 snap-start md:w-auto md:max-w-none">
                  <TarjetaEvento e={p} pasado oscuro={oscuro} base={base} />
                </div>
              ))}
            </div>
          </section>
        )}

        {mas.length > 0 && (
          <section className="flex flex-col gap-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="titulo text-3xl">Más eventos</h2>
              <Link href={base} className="font-bold" style={{ color: oscuro ? "#FFFFFF" : "#008549" }}>
                Ver eventos
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-5">
              {mas.map((p) => (
                <TarjetaEvento key={p.id} e={p} oscuro={oscuro} base={base} />
              ))}
            </div>
          </section>
        )}

        {/* CÓMO INSCRIBIRSE · mismo bloque en todas las rutas y tours (solo web: en la app ya se inscriben) */}
        {!esPasado && !app && (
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
                    <a href={tiendas.ios} target="_blank" rel="noopener" aria-label="Descargar en el App Store">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/tiendas/app-store.png" alt="Descargar en el App Store" className="h-11 w-auto" />
                    </a>
                    <a href={tiendas.android} target="_blank" rel="noopener" aria-label="Disponible en Google Play">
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
                      <span className="titulo text-[28px] leading-none" data-acento style={{ color: acento }}>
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
      </main>
    </div>
  );
}


// Foto o vídeo de fondo (rellena su caja). "contener" para mapas: se ve entero, sin recortar.
function Media({ url, sizes, contener = false }: { url: string; sizes: string; contener?: boolean }) {
  const ajuste = contener ? "object-contain" : "object-cover";
  if (/\.(mp4|webm|mov)$/i.test(url)) return <video src={url} autoPlay muted loop playsInline className={`absolute inset-0 h-full w-full ${ajuste}`} />;
  return <Image src={url} alt="" fill sizes={sizes} unoptimized={!url.includes(".supabase.co/")} className={ajuste} />;
}

