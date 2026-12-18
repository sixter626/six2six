import Link from "next/link";
import type { ReactNode } from "react";
import { Cabecera } from "./cabecera";
import { Pie } from "./pie";
import { enlaceEuropeTour } from "@/lib/eventos";

// Cabecera de página interior: fondo negro, título grande y entradilla.
export function CabeceraPagina({
  antetitulo,
  titulo,
  entradilla,
  imagen,
  video,
  children,
}: {
  antetitulo?: string;
  titulo: ReactNode;
  entradilla?: string;
  imagen?: string;
  /** Vídeo de fondo (mp4), en bucle y sin sonido */
  video?: string;
  children?: ReactNode;
}) {
  const fondo = !!(imagen || video);
  // Sin overflow-hidden: el megamenú de la cabecera debe poder salir por debajo
  return (
    <div className="relative bg-negro text-blanco">
      {video ? (
        <>
          <video src={video} poster={imagen} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0.55)_0%,rgba(11,11,12,0.35)_45%,rgba(11,11,12,0.85)_100%)]" />
        </>
      ) : imagen ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imagen} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
      ) : null}
      <div className="relative">
        <Cabecera solida={!fondo} />
        <div className={`px-5 pb-14 md:px-10 md:pb-20 ${fondo ? "pt-40 md:pt-56" : "pt-10 md:pt-16"}`}>
          {antetitulo && <span className="text-xs font-bold tracking-[0.16em] text-verde">{antetitulo}</span>}
          <h1 className="titulo mt-3 max-w-5xl text-5xl md:text-[88px]">{titulo}</h1>
          {entradilla && <p className="mt-5 max-w-2xl text-lg text-[#E4E6E8] md:text-xl">{entradilla}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}

const SOBRE = [
  { href: "/que-es-6to6", label: "Qué es 6to6" },
  { href: "/historia", label: "Historia" },
  { href: "/sponsors", label: "Sponsors y Partners" },
];

// Pestañas bajo la cabecera de las páginas de un apartado del menú (Sobre 6to6 o Europe Tour)
function Pestanas({ etiqueta, items, actual, oscuro = false }: { etiqueta: string; items: { href: string; label: string }[]; actual: string; oscuro?: boolean }) {
  return (
    <nav aria-label={etiqueta} className={`border-b ${oscuro ? "border-white/[0.14]" : "border-linea"}`}>
      <div className="flex gap-6 overflow-x-auto px-5 md:px-10">
        <span className={`hidden shrink-0 py-4 text-xs font-bold tracking-[0.16em] uppercase md:block ${oscuro ? "text-gris" : "text-gris-oscuro"}`}>{etiqueta}</span>
        {items.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            aria-current={actual === s.href ? "page" : undefined}
            className={`shrink-0 border-b-2 py-4 text-sm font-semibold ${
              actual === s.href ? (oscuro ? "border-blanco" : "border-negro") : oscuro ? "border-transparent text-gris hover:text-blanco" : "border-transparent text-gris-oscuro hover:text-negro"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function NavSobre({ actual }: { actual: string }) {
  return <Pestanas etiqueta="Sobre nosotros" items={SOBRE} actual={actual} />;
}

export async function NavEuropeTour({ actual, oscuro = false }: { actual: string; oscuro?: boolean }) {
  const proxima = await enlaceEuropeTour();
  return (
    <Pestanas
      etiqueta="Europe Tour"
      items={[
        { href: proxima, label: "Próxima edición" },
        { href: "/europe-tour/que-es-et", label: "Qué es ET" },
        { href: "/europe-tour/ediciones-pasadas", label: "Ediciones pasadas" },
      ]}
      actual={actual}
      oscuro={oscuro}
    />
  );
}

export function Pagina({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Pie />
    </>
  );
}

export function Cifras({ cifras, oscuro = false }: { cifras: { valor: string; label: string }[]; oscuro?: boolean }) {
  return (
    <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
      {cifras.map((c) => (
        <div key={c.label} className="flex flex-col gap-1">
          <dt className="titulo text-5xl md:text-6xl">{c.valor}</dt>
          <dd className={oscuro ? "text-gris" : "text-gris-oscuro"}>{c.label}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Foto({ etiqueta, className = "" }: { etiqueta: string; className?: string }) {
  return (
    <div className={`flex items-end rounded-[10px] bg-superficie-oscura p-4 text-[11px] font-semibold tracking-[0.1em] text-gris ${className}`}>
      [{etiqueta}]
    </div>
  );
}
