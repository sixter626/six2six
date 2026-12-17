"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Megamenú de escritorio (canvas: "Megamenú · Eventos / Europe Tour / Sobre 6to6").
// Un solo panel abierto a la vez, a todo el ancho bajo la cabecera, con velo sobre la página.
// Se abre al pasar el ratón o al hacer clic; se cierra al salir, con Esc o al elegir un enlace.

export type TarjetaMenu = { href: string; titulo: string; meta: string; etiqueta?: string; foto: string | null; video?: string | null; esPoster?: boolean };
export type DatosMegamenu = {
  proximo: TarjetaMenu | null;
  siguientes: TarjetaMenu[];
  proximaET: TarjetaMenu | null;
  ediciones: TarjetaMenu[];
  enlaceET: string;
};

type Clave = "eventos" | "et" | "sobre";
type EnlaceMenu = { href: string; titulo: string; texto: string };

const ENLACES: Record<Clave, { kicker: string; titulo: string; enlaces: (d: DatosMegamenu) => EnlaceMenu[] }> = {
  eventos: {
    kicker: "EVENTOS",
    titulo: "Rutas y Tours",
    enlaces: () => [
      { href: "/eventos", titulo: "Todos los eventos", texto: "El calendario completo de la temporada." },
      { href: "/eventos?tipo=ruta", titulo: "Rutas", texto: "Un día de carretera, salida y comida." },
      { href: "/eventos?tipo=tour", titulo: "Tours", texto: "Varios días recorriendo Europa y el mundo." },
      { href: "/eventos#pasados", titulo: "Eventos pasados", texto: "Más de 160 eventos en el archivo." },
    ],
  },
  et: {
    kicker: "EUROPE TOUR",
    titulo: "15 ediciones recorriendo Europa",
    enlaces: (d) => [
      { href: d.enlaceET, titulo: "Próxima edición", texto: "La siguiente salida del Europe Tour." },
      { href: "/europe-tour/que-es-et", titulo: "Qué es ET", texto: "Llegar antes no es lo que cuenta." },
      { href: "/europe-tour/ediciones-pasadas", titulo: "Ediciones pasadas", texto: "Todas las ediciones, año a año." },
    ],
  },
  sobre: {
    kicker: "SOBRE 6TO6",
    titulo: "La Comunidad del Automóvil Deportivo",
    enlaces: () => [
      { href: "/que-es-6to6", titulo: "Qué es 6to6", texto: "La Comunidad del Automóvil Deportivo." },
      { href: "/historia", titulo: "Historia", texto: "20 años y 15 Europe Tours, edición a edición." },
      { href: "/sponsors", titulo: "Sponsors y Partners", texto: "Las marcas que nos acompañan." },
    ],
  },
};

const Flecha = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function Foto({ src, className = "" }: { src: string | null; className?: string }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${className}`} />;
}

function Seccion({ titulo, href, texto }: { titulo: string; href?: string; texto?: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-xs font-bold tracking-[0.14em] text-gris">{titulo}</span>
      {href && texto ? (
        <Link href={href} className="text-[13px] font-bold text-verde">
          {texto}
        </Link>
      ) : null}
    </div>
  );
}

function Destacado({ etiqueta, titulo, meta, cta, href, foto, video = null, esPoster = false, fondo = "#2A2C2F" }: { etiqueta: string; titulo: string; meta: string; cta: string; href: string; foto: string | null; video?: string | null; esPoster?: boolean; fondo?: string }) {
  return (
    <Link href={href} className="relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[10px] text-blanco" style={{ background: fondo }}>
      {video ? <video src={video} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" /> : <Foto src={foto} />}
      {/* Un póster ya lleva su título y fechas: solo se le añade el botón */}
      <span className={`absolute inset-0 ${esPoster && !video ? "bg-[linear-gradient(180deg,rgba(0,0,0,0)_70%,rgba(0,0,0,0.6)_100%)]" : "bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(0,0,0,0.85)_100%)]"}`} />
      <span className="relative flex flex-col gap-2.5 p-6">
        {esPoster && !video ? null : (
          <>
            <span className="self-start rounded-full bg-verde px-2.5 py-[5px] text-[11px] font-bold tracking-[0.1em]">{etiqueta}</span>
            <span className="titulo text-[30px] leading-none">{titulo}</span>
            {meta ? <span className="text-sm text-[#E4E6E8]">{meta}</span> : null}
          </>
        )}
        <span className="mt-1.5 inline-flex h-[42px] items-center gap-2 self-start rounded-full bg-blanco px-5 text-sm font-bold text-negro">
          {cta}
          <Flecha />
        </span>
      </span>
    </Link>
  );
}

function Panel({ clave, d }: { clave: Clave; d: DatosMegamenu }) {
  const conf = ENLACES[clave];
  const columnaEnlaces = (
    <div className="flex flex-col">
      <span className="text-xs font-bold tracking-[0.14em] text-verde">{conf.kicker}</span>
      <span className="titulo mb-3 mt-2.5 text-[26px] leading-none">{conf.titulo}</span>
      {conf.enlaces(d).map((e) => (
        <Link key={e.titulo} href={e.href} className="group/enlace flex flex-col gap-1 border-b border-white/10 py-3.5">
          <span className="flex items-center justify-between text-lg font-bold">
            {e.titulo}
            <span className="text-[#6B7075] transition group-hover/enlace:translate-x-1 group-hover/enlace:text-blanco">
              <Flecha />
            </span>
          </span>
          <span className="text-[13px] leading-[1.45] text-gris">{e.texto}</span>
        </Link>
      ))}
      {clave === "eventos" ? (
        <Link href="/membership" className="mt-[18px] text-[13px] text-gris">
          ¿Cómo inscribirse? <span className="font-bold text-blanco">Membership Anual</span>
        </Link>
      ) : null}
    </div>
  );

  let centro: React.ReactNode = null;
  let destacado: React.ReactNode = null;

  if (clave === "eventos") {
    centro = (
      <div className="flex flex-col gap-3.5">
        <Seccion titulo="PRÓXIMOS" href="/eventos" texto="Ver calendario" />
        <div className="grid grid-cols-3 gap-4">
          {d.siguientes.map((e) => (
            <Link key={e.href} href={e.href} className="flex flex-col gap-2">
              <span className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-[#2A2C2F]">
                <Foto src={e.foto} />
              </span>
              <span className="text-[11px] font-bold tracking-[0.1em] text-verde">{e.etiqueta}</span>
              <span className="text-[15px] font-bold leading-tight">{e.titulo}</span>
              <span className="text-xs text-gris">{e.meta}</span>
            </Link>
          ))}
        </div>
      </div>
    );
    destacado = d.proximo ? (
      <Destacado etiqueta="PRÓXIMO EVENTO" titulo={d.proximo.titulo} meta={d.proximo.meta} cta="Ver evento" href={d.proximo.href} foto={d.proximo.foto} video={d.proximo.video} esPoster={d.proximo.esPoster} />
    ) : null;
  } else if (clave === "et") {
    centro = (
      <div className="flex flex-col gap-3.5">
        <Seccion titulo="EDICIONES PASADAS" href="/europe-tour/ediciones-pasadas" texto="Ver todas" />
        <div className="grid grid-cols-2 gap-4">
          {d.ediciones.map((e) => (
            <Link key={e.href} href={e.href} className="relative flex aspect-[16/10] flex-col justify-end overflow-hidden rounded-[10px] bg-[#2A2C2F] p-4">
              <Foto src={e.foto} />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_40%,rgba(0,0,0,0.75)_100%)]" />
              <span className="titulo relative text-[32px] leading-none">{e.titulo}</span>
              <span className="relative text-xs text-[#E4E6E8]">{e.meta}</span>
            </Link>
          ))}
        </div>
      </div>
    );
    destacado = d.proximaET ? (
      <Destacado etiqueta="PRÓXIMA EDICIÓN" titulo={d.proximaET.titulo} meta={d.proximaET.meta} cta="Ver evento" href={d.proximaET.href} foto={d.proximaET.foto} video={d.proximaET.video} esPoster={d.proximaET.esPoster} fondo="#0F3D2A" />
    ) : null;
  } else {
    centro = (
      <div className="flex flex-col gap-3.5">
        <Seccion titulo="EN CIFRAS" />
        <div className="grid grid-cols-3 gap-4">
          {[
            ["20", "años de comunidad"],
            ["15", "Europe Tours"],
            ["+160", "eventos en el archivo"],
          ].map(([n, t]) => (
            <div key={t} className="flex flex-col gap-1.5 rounded-[10px] bg-[#1A1B1D] px-5 py-[22px]">
              <span className="titulo text-[40px] leading-none">{n}</span>
              <span className="text-[13px] text-gris">{t}</span>
            </div>
          ))}
        </div>
        <Link href="/historia" className="flex items-center gap-5 rounded-[10px] bg-[#1A1B1D] px-5 py-[18px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/20-anos.svg" alt="20 años" className="block h-14 w-auto" />
          <span className="flex flex-col gap-1">
            <span className="text-[15px] font-bold">20 años de carretera</span>
            <span className="text-[13px] text-gris">Recorre la historia, edición a edición.</span>
          </span>
          <span className="ml-auto text-[#6B7075]">
            <Flecha />
          </span>
        </Link>
      </div>
    );
    destacado = (
      <Destacado etiqueta="COMUNIDAD SIX2SIX" titulo="Únete a la comunidad" meta="Membership Anual: calendario completo, app y ventajas." cta="Hazte miembro" href="/membership" foto={null} />
    );
  }

  return (
    <div className="grid grid-cols-[300px_minmax(0,1fr)_400px] items-start gap-12 px-10 pb-11 pt-9 xl:grid-cols-[320px_minmax(0,1fr)_440px]">
      {columnaEnlaces}
      {centro}
      {destacado ?? <span />}
    </div>
  );
}

export function NavMegamenu({ d, enlaces }: { d: DatosMegamenu; enlaces: { href: string; label: string }[] }) {
  const [abierto, setAbierto] = useState<Clave | null>(null);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);

  const abrir = (c: Clave) => {
    if (espera.current) clearTimeout(espera.current);
    setAbierto(c);
  };
  const cerrarLuego = () => {
    if (espera.current) clearTimeout(espera.current);
    espera.current = setTimeout(() => setAbierto(null), 180);
  };
  const seguir = () => {
    if (espera.current) clearTimeout(espera.current);
  };

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(null);
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  const disparador = (c: Clave, titulo: string) => {
    const on = abierto === c;
    return (
      <button
        key={c}
        type="button"
        aria-expanded={on}
        aria-haspopup="true"
        onMouseEnter={() => abrir(c)}
        onMouseLeave={cerrarLuego}
        onClick={() => abrir(c)}
        className={`relative inline-flex cursor-pointer items-center gap-1.5 ${on ? "text-verde" : "hover:opacity-90"}`}
      >
        {titulo}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition ${on ? "rotate-180" : ""}`}>
          <path d="M6 9l6 6 6-6" />
        </svg>
        {on ? <span className="absolute inset-x-0 -bottom-[29px] h-0.5 bg-verde" /> : null}
      </button>
    );
  };

  const [eventos, ...resto] = enlaces;
  return (
    <>
      <nav aria-label="Principal" className="hidden gap-8 text-sm font-semibold md:flex">
        {disparador("eventos", eventos.label)}
        {disparador("et", "Europe Tour")}
        {disparador("sobre", "Sobre 6to6")}
        {resto.map((m) => {
          const externo = m.href.startsWith("http");
          return (
            <Link key={m.label} href={m.href} onMouseEnter={() => setAbierto(null)} className="inline-flex items-center gap-1 hover:opacity-90" {...(externo ? { target: "_blank", rel: "noopener" } : {})}>
              {m.label}
              {externo ? (
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              ) : null}
            </Link>
          );
        })}
      </nav>
      {abierto ? (
        <>
          {/* velo sobre la página */}
          <div className="fixed inset-0 -z-10 hidden bg-black/55 md:block" onClick={() => setAbierto(null)} aria-hidden="true" />
          <div
            className="absolute inset-x-0 top-full z-[2] hidden border-t border-white/[0.12] bg-negro text-blanco shadow-[0_24px_48px_rgba(0,0,0,0.5)] md:block"
            onMouseEnter={seguir}
            onMouseLeave={cerrarLuego}
            onClickCapture={(e) => (e.target as HTMLElement).closest("a") && setAbierto(null)}
          >
            <Panel clave={abierto} d={d} />
          </div>
        </>
      ) : null}
    </>
  );
}
