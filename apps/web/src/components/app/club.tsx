import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Rango } from "@/lib/club";

const ESTILO_RANGO: Record<Rango, string> = {
  rookie: "border border-white/35 text-[#B4B8BC]",
  master: "border border-[#9AA0A6] bg-[#2A2C2F] text-[#E4E6E8]",
  legend: "border border-verde bg-verde text-blanco",
};
const NOMBRE_RANGO: Record<Rango, string> = { rookie: "Rookie", master: "Master", legend: "Legend" };

/** Rango por Europe Tour: Rookie (1.º), Master (2–5), Legend (6 o más). */
export function InsigniaRango({ rango, europeTours }: { rango: Rango | null; europeTours?: number }) {
  if (!rango) return null;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] whitespace-nowrap uppercase ${ESTILO_RANGO[rango]}`}>
      {NOMBRE_RANGO[rango]}
      {europeTours ? ` · ${europeTours} ET` : ""}
    </span>
  );
}

export function Avatar({ url, iniciales, tam = 56, borde = false }: { url: string | null; iniciales: string; tam?: number; borde?: boolean }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#34373B] font-extrabold ${borde ? "ring-2 ring-verde" : ""}`}
      style={{ width: tam, height: tam, fontSize: Math.round(tam * 0.36) }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : iniciales}
    </span>
  );
}

export const EnVenta = () => (
  <span className="absolute top-2 left-2 rounded-full bg-blanco px-2 py-[3px] text-[10px] font-extrabold tracking-[0.12em] text-negro">EN VENTA</span>
);

/** 1 a 5 puntos verdes (dificultad, tráfico). */
export function Puntos({ n }: { n: number | null }) {
  return (
    <span className="flex gap-[3px]" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${n && i <= n ? "bg-verde" : "bg-white/15"}`} />
      ))}
    </span>
  );
}

/** Cabecera de las pantallas del Club: eyebrow + título grande. */
export function CabeceraClub({ eyebrow, titulo }: { eyebrow?: string; titulo: string }) {
  return (
    <div className="flex flex-col gap-1.5 px-5 pt-1">
      {eyebrow && <span className="text-[11px] font-semibold tracking-[0.2em] text-gris uppercase">{eyebrow}</span>}
      <h1 className="titulo text-[30px] leading-none">{titulo}</h1>
    </div>
  );
}

/** Filtros en píldoras (enlaces con ?f=). */
export function Filtros({ base, actual, opciones }: { base: string; actual: string; opciones: { valor: string; texto: string }[] }) {
  return (
    <div className="flex gap-2 overflow-x-auto px-5 pt-3.5 [scrollbar-width:none]">
      {opciones.map((o) => {
        const sel = o.valor === actual;
        return (
          <Link
            key={o.valor}
            href={o.valor ? `${base}?f=${encodeURIComponent(o.valor)}` : base}
            aria-current={sel ? "true" : undefined}
            className={`shrink-0 rounded-full px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap ${sel ? "bg-blanco text-negro" : "border border-white/20 text-[#B4B8BC]"}`}
          >
            {o.texto}
          </Link>
        );
      })}
    </div>
  );
}

export function TituloSeccion({ texto, enlace }: { texto: string; enlace?: { href: string; texto: string } }) {
  return (
    <div className="flex items-baseline justify-between px-5 pt-7">
      <h2 className="text-[13px] font-semibold tracking-[0.16em] text-gris uppercase">{texto}</h2>
      {enlace && (
        <Link href={enlace.href} className="flex items-center text-[13px] font-semibold text-verde">
          {enlace.texto}
          <ChevronRight size={14} />
        </Link>
      )}
    </div>
  );
}
