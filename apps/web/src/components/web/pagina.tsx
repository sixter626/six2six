import Link from "next/link";
import type { ReactNode } from "react";
import { Cabecera } from "./cabecera";
import { Pie } from "./pie";

// Cabecera de página interior: fondo negro, título grande y entradilla.
export function CabeceraPagina({
  antetitulo,
  titulo,
  entradilla,
  imagen,
  children,
}: {
  antetitulo?: string;
  titulo: ReactNode;
  entradilla?: string;
  imagen?: string;
  children?: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden bg-negro text-blanco">
      {imagen && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imagen} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
      )}
      <div className="relative">
        <Cabecera solida={!imagen} />
        <div className={`px-5 pb-14 md:px-12 md:pb-20 ${imagen ? "pt-40 md:pt-56" : "pt-10 md:pt-16"}`}>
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
  { href: "/la-esencia-europe-tour", label: "La esencia de Europe Tour" },
  { href: "/sponsors", label: "Sponsors y Partners" },
];

export function NavSobre({ actual }: { actual: string }) {
  return (
    <nav aria-label="Sobre 6to6" className="border-b border-linea">
      <div className="mx-auto flex max-w-[1440px] gap-6 overflow-x-auto px-5 md:px-12">
        <span className="hidden shrink-0 py-4 text-xs font-bold tracking-[0.16em] text-gris-oscuro md:block">SOBRE NOSOTROS</span>
        {SOBRE.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            aria-current={actual === s.href ? "page" : undefined}
            className={`shrink-0 border-b-2 py-4 text-sm font-semibold ${actual === s.href ? "border-negro" : "border-transparent text-gris-oscuro hover:text-negro"}`}
          >
            {s.label}
          </Link>
        ))}
      </div>
    </nav>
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
