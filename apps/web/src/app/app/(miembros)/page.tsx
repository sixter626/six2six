/* eslint-disable @next/next/no-img-element -- fotos de Supabase y redes, ya optimizadas */
import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, Bell, MessageCircle, QrCode } from "lucide-react";
import {
  esLifetime,
  eventosApp,
  exigirMiembro,
  membershipActual,
  NIVELES,
  nombreCompleto,
  numeroMiembro,
} from "@/lib/app";
import { etiquetaTipo } from "@/lib/eventos";
import { fechaCorta, fechaEvento } from "@/lib/fechas";
import { LogoApp } from "@/components/app/barra";
import { PANTALLA, SECCION } from "@/components/app/estilos";
import {
  Avatar,
  EnVenta,
  InsigniaRango,
  TituloSeccion,
} from "@/components/app/club";
import {
  cochesClub,
  directorio,
  iniciales,
  nombreCorto,
  redesClub,
} from "@/lib/club";
import { BloqueInstagram, BloqueTV } from "@/components/app/modulo-redes";
import { CATEGORIAS } from "@/lib/contenido";

export const metadata = { title: "Inicio · SIX2SIX" };

const diasHasta = (iso: string) =>
  Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));

async function Inicio() {
  const { supabase, perfil } = await exigirMiembro();
  const [
    membership,
    { proximos },
    { data: inscripciones },
    { data: avisos },
    sixters,
    coches,
    redes,
    { data: news },
  ] = await Promise.all([
    membershipActual(supabase, perfil.id),
    eventosApp(supabase),
    supabase
      .from("inscripciones")
      .select("evento_id, estado")
      .eq("perfil_id", perfil.id)
      .in("estado", ["pagada", "pendiente_pago", "lista_espera", "oferta"]),
    supabase
      .from("avisos")
      .select("id, titulo, texto, url, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    directorio(supabase),
    cochesClub(supabase, { limite: 10 }),
    redesClub(supabase, 6),
    supabase
      .from("posts")
      .select("id, slug, titulo, portada_url, categoria, publicado_en")
      .not("publicado_en", "is", null)
      .order("publicado_en", { ascending: false })
      .limit(8),
  ]);
  const yo = sixters.find((s) => s.id === perfil.id);
  const nuevos = sixters.slice(0, 12);
  const inscritos = new Map(
    (inscripciones ?? []).map((i) => [
      i.evento_id as string,
      i.estado as string,
    ]),
  );
  const miProximo = proximos.find((e) => inscritos.get(e.id) === "pagada");
  const abiertos = proximos.filter((e) => e.id !== miProximo?.id).slice(0, 8);
  const { data: privado } = miProximo
    ? await supabase
        .from("evento_privado")
        .select("whatsapp_grupo_url, roadbook_url")
        .eq("evento_id", miProximo.id)
        .maybeSingle()
    : { data: null };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-5 pt-[max(env(safe-area-inset-top),16px)]">
        <LogoApp alto={16} />
        <a
          href="#avisos"
          aria-label="Avisos"
          className="-mr-2.5 flex h-11 w-11 items-center justify-center"
        >
          <Bell size={22} strokeWidth={1.8} />
        </a>
      </div>
      <h1 className="titulo px-5 pt-3 text-[20px] leading-none">
        Hola, {perfil.nombre}
      </h1>

      <Link
        href="/app/carnet"
        className="mx-5 mt-5 flex items-end justify-between gap-3 rounded-[10px] border border-white/10 bg-superficie-oscura p-5"
      >
        <span className="flex flex-col gap-3.5">
          <span className="flex items-center gap-2">
            <LogoApp alto={12} />
            <span className="text-[11px] font-semibold tracking-[0.16em] text-verde uppercase">
              {NIVELES[perfil.nivel]}
            </span>
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-[17px] font-semibold">
              {nombreCompleto(perfil)}
            </span>
            <span className="text-[13px] text-gris">
              Nº {numeroMiembro(perfil.numero_miembro)}
              {esLifetime(membership)
                ? " · Lifetime"
                : membership
                  ? ` · Válida hasta ${fechaCorta(membership.periodo_fin)}`
                  : ""}
            </span>
          </span>
        </span>
        <span className="flex flex-col items-end gap-2.5">
          <InsigniaRango
            rango={yo?.rango ?? null}
            europeTours={yo?.europe_tours}
          />
          <span className="flex flex-col items-center gap-1">
            <QrCode size={30} strokeWidth={1.6} />
            <span className="text-[11px] text-gris">Carnet</span>
          </span>
        </span>
      </Link>

      <section className="flex flex-col gap-3 pt-7">
        <div className="flex items-baseline justify-between px-5">
          <h2 className={SECCION}>Próximos eventos</h2>
          <Link
            href="/app/eventos"
            className="text-[13px] font-semibold text-verde"
          >
            Ver todos
          </Link>
        </div>
        {miProximo && (
          <div className="px-5">
            <div className="flex flex-col gap-3.5 rounded-[10px] border border-white/[0.08] bg-superficie-oscura p-3.5">
              <Link
                href={`/app/eventos/${miProximo.slug}`}
                className="flex gap-3.5"
              >
                <span className="relative aspect-[3/4] w-[84px] shrink-0 overflow-hidden rounded-[5px] bg-[#2A2C2F]">
                  {miProximo.poster_url && (
                    <img
                      src={miProximo.poster_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </span>
                <span className="flex flex-col justify-center gap-1.5">
                  <span className="self-start rounded-full border border-white/70 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase">
                    {etiquetaTipo(miProximo.tipo)}
                  </span>
                  <span className="titulo text-xl leading-none">
                    {miProximo.titulo}
                  </span>
                  <span className="text-[13px] text-[#B4B8BC]">
                    {fechaEvento(miProximo.fecha_inicio, miProximo.fecha_fin)} ·
                    Faltan {diasHasta(miProximo.fecha_inicio)} días
                  </span>
                  <span className="text-xs font-semibold text-verde">
                    Inscrito
                  </span>
                </span>
              </Link>
              {(privado?.whatsapp_grupo_url || privado?.roadbook_url) && (
                <div className="grid grid-cols-2 gap-2">
                  {privado?.whatsapp_grupo_url && (
                    <a
                      href={privado.whatsapp_grupo_url}
                      target="_blank"
                      rel="noopener"
                      className="flex h-11 items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-negro text-[13px] font-semibold"
                    >
                      <MessageCircle size={16} /> Grupo WhatsApp
                    </a>
                  )}
                  {privado?.roadbook_url && (
                    <a
                      href={privado.roadbook_url}
                      target="_blank"
                      rel="noopener"
                      className="flex h-11 items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-negro text-[13px] font-semibold"
                    >
                      <BookOpen size={16} /> Roadbook
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        {abiertos.length ? (
          <div className="flex snap-x gap-3 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none]">
            {abiertos.map((e) => (
              <Link
                key={e.id}
                href={`/app/eventos/${e.slug}`}
                className="flex w-[150px] shrink-0 snap-start flex-col gap-2"
              >
                <span className="relative aspect-[3/4] overflow-hidden rounded-[5px] bg-[#2A2C2F]">
                  {e.poster_url && (
                    <img
                      src={e.poster_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                  {inscritos.has(e.id) && (
                    <span className="absolute top-2 left-2 rounded-full bg-verde px-2 py-0.5 text-[10px] font-bold tracking-[0.08em]">
                      {inscritos.get(e.id) === "lista_espera"
                        ? "LISTA DE ESPERA"
                        : "INSCRITO"}
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-semibold tracking-[0.1em] whitespace-nowrap text-gris uppercase">
                  {etiquetaTipo(e.tipo)} ·{" "}
                  {fechaEvento(e.fecha_inicio, e.fecha_fin)}
                </span>
                <span className="text-[15px] leading-tight font-semibold">
                  {e.titulo}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="px-5 text-[13px] text-gris">
            No hay eventos publicados ahora mismo.
          </p>
        )}
      </section>

      {coches.length > 0 && (
        <section>
          <TituloSeccion
            texto="Nuevos coches"
            enlace={{ href: "/app/coches", texto: "Ver todos" }}
          />
          <div className="flex snap-x gap-3 overflow-x-auto scroll-px-5 px-5 pt-3 pb-1 [scrollbar-width:none]">
            {coches.map((c) => (
              <Link
                key={c.id}
                href={`/app/sixters/${c.dueno.id}`}
                className="flex w-[210px] shrink-0 snap-start flex-col gap-2"
              >
                <span className="relative aspect-[3/2] overflow-hidden rounded-[5px] bg-[#2A2C2F]">
                  {c.foto && (
                    <img
                      src={c.foto}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                  {c.en_venta && <EnVenta />}
                </span>
                <span className="flex flex-col">
                  <span className="text-[11px] font-semibold tracking-[0.12em] text-gris uppercase">
                    {c.marca}
                  </span>
                  <span className="truncate text-[15px] font-semibold">
                    {c.modelo}
                  </span>
                  <span className="text-xs text-[#8A9096]">
                    de {nombreCorto(c.dueno)}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {nuevos.length > 0 && (
        <section>
          <TituloSeccion
            texto="Nuevos Sixters"
            enlace={{ href: "/app/sixters", texto: "Ver todos" }}
          />
          <div className="flex gap-3 overflow-x-auto px-5 pt-3 pb-1 [scrollbar-width:none]">
            {nuevos.map((x) => (
              <Link
                key={x.id}
                href={`/app/sixters/${x.id}`}
                className="flex w-[76px] shrink-0 flex-col items-center gap-1.5 text-center"
              >
                <Avatar
                  url={x.avatar_url}
                  iniciales={iniciales(x)}
                  tam={60}
                  borde
                />
                <span className="w-full truncate text-xs font-semibold">
                  {nombreCorto(x)}
                </span>
                {x.rango ? (
                  <InsigniaRango rango={x.rango} />
                ) : (
                  <span className="text-[10px] text-[#6B7075]">Nuevo</span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      <BloqueInstagram d={redes} />

      {(news ?? []).length > 0 && (
        <section>
          <TituloSeccion
            texto="News"
            enlace={{ href: "/app/news", texto: "Ver todas" }}
          />
          <div className="flex snap-x gap-3 overflow-x-auto scroll-px-5 px-5 pt-3 pb-1 [scrollbar-width:none]">
            {(news ?? []).map((n) => (
              <Link
                key={n.id}
                href={`/app/news/${n.slug}`}
                className="flex w-[240px] shrink-0 snap-start flex-col gap-2"
              >
                <span className="relative aspect-[16/10] overflow-hidden rounded-[5px] bg-[#2A2C2F]">
                  {n.portada_url && (
                    <img
                      src={n.portada_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </span>
                <span className="text-[10px] font-semibold tracking-[0.1em] text-gris uppercase">
                  {CATEGORIAS[n.categoria as keyof typeof CATEGORIAS] ?? ""} ·{" "}
                  {fechaCorta(n.publicado_en!)}
                </span>
                <span className="line-clamp-2 text-[15px] leading-tight font-semibold">
                  {n.titulo}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <BloqueTV d={redes} />

      <section className="flex flex-col gap-1 px-5 pt-7">
        <h2 id="avisos" className={`${SECCION} mb-2 scroll-mt-4`}>
          Avisos
        </h2>
        {avisos?.length ? (
          avisos.map((a) => {
            const contenido = (
              <>
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-verde" />
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold">{a.titulo}</span>
                  <span className="text-xs text-[#8A9096]">
                    {a.texto ?? fechaCorta(a.created_at)}
                  </span>
                </span>
              </>
            );
            return a.url ? (
              <a
                key={a.id}
                href={a.url}
                className="flex items-start gap-3 border-t border-white/[0.08] py-3"
              >
                {contenido}
              </a>
            ) : (
              <div
                key={a.id}
                className="flex items-start gap-3 border-t border-white/[0.08] py-3"
              >
                {contenido}
              </div>
            );
          })
        ) : (
          <p className="border-t border-white/[0.08] py-3 text-[13px] text-gris">
            No tienes avisos nuevos.
          </p>
        )}
      </section>
    </div>
  );
}

export default function PaginaInicio() {
  return (
    <main className={PANTALLA}>
      <Suspense fallback={null}>
        <Inicio />
      </Suspense>
    </main>
  );
}
