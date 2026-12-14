"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export type EventoLista = {
  id: string;
  slug: string;
  nombre: string;
  tipo: string;
  etiqueta: string;
  fecha: string;
  foto: string | null;
};

// Escritorio: los 5 filtros del canvas. Móvil: solo Todos, Rutas y Tours.
const FILTROS: [string, string, boolean][] = [
  ["todos", "Todos", true],
  ["ruta", "Rutas", true],
  ["tour", "Tours", true],
  ["trackday", "Trackdays", false],
  ["gala", "Galas", false],
];
const POR_PAGINA = 15;
const cuenta = (n: number) => `${n} ${n === 1 ? "evento" : "eventos"}`;

function Foto({ src, nombre }: { src: string | null; nombre: string }) {
  if (!src)
    return (
      <span className="absolute inset-0 flex items-end bg-[#1F2124] p-4">
        <span className="titulo text-xl leading-none">{nombre}</span>
      </span>
    );
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="(min-width: 768px) 20vw, 50vw"
      unoptimized={!src.includes(".supabase.co/")}
      className="object-cover transition duration-500 group-hover:scale-[1.03]"
    />
  );
}

export function ListadoEventos({ inicial, proximos, pasados }: { inicial: string; proximos: EventoLista[]; pasados: EventoLista[] }) {
  const [tipo, setTipo] = useState(FILTROS.some(([id]) => id === inicial) ? inicial : "todos");
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const ok = (e: EventoLista) => tipo === "todos" || e.tipo === tipo;
  const prox = proximos.filter(ok);
  const pas = pasados.filter(ok);

  return (
    <>
      {/* TÍTULO + FILTROS (fijos al hacer scroll) */}
      <section className="sticky top-0 z-10 border-b border-white/[0.14] bg-negro">
        <div className="flex flex-wrap items-center justify-between gap-x-7 gap-y-4 px-5 py-[18px] md:px-10">
          <div className="flex flex-wrap items-center gap-5">
            <h2 className="titulo text-[22px] md:text-[30px]">Eventos</h2>
            <div role="group" aria-label="Tipo de evento" className="flex flex-wrap gap-2">
              {FILTROS.map(([id, label, enMovil]) => {
                const activo = tipo === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={activo}
                    onClick={() => {
                      setTipo(id);
                      setVisibles(POR_PAGINA);
                    }}
                    className={`${enMovil ? "inline-flex" : "hidden md:inline-flex"} h-11 cursor-pointer items-center rounded-full border-[1.5px] px-[18px] text-sm font-bold ${
                      activo ? "border-blanco bg-blanco text-negro" : "border-white/25 bg-transparent text-blanco"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <span className="text-sm font-semibold text-gris">Precios e inscripción solo para miembros</span>
        </div>
      </section>

      {/* PRÓXIMOS EVENTOS */}
      <section className="flex flex-col gap-6 px-5 pt-5 md:px-10 md:pt-10">
        <div className="flex items-baseline gap-3">
          <h2 className="titulo text-[26px]">Próximos eventos</h2>
          <span className="text-sm text-gris">{cuenta(prox.length)}</span>
        </div>
        {prox.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-5">
            {prox.map((e) => (
              <div key={e.id} className="flex flex-col gap-3">
                <Link href={`/eventos/${e.slug}`} aria-label={e.nombre} className="group relative block aspect-[3/4] overflow-hidden rounded-[10px] bg-[#2A2C2F]">
                  <Foto src={e.foto} nombre={e.nombre} />
                </Link>
                <div className="flex flex-nowrap items-center gap-1.5 md:flex-wrap md:gap-2">
                  <span className="whitespace-nowrap rounded-full bg-verde px-1.5 py-[3px] text-[9px] font-bold tracking-[0.08em] text-blanco md:px-2 md:py-1 md:text-[11px] md:tracking-[0.1em]">
                    {e.etiqueta}
                  </span>
                  <span className="whitespace-nowrap text-[11px] font-semibold text-gris md:text-[13px]">{e.fecha}</span>
                </div>
                <Link href={`/eventos/${e.slug}`} className="text-[19px] leading-tight font-extrabold">
                  {e.nombre}
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-7 text-base text-gris md:py-12">
            No hay próximos eventos de este tipo publicados. Los anunciamos primero a los miembros.
          </div>
        )}
      </section>

      {/* EVENTOS PASADOS */}
      {pas.length > 0 && (
        <section className="mt-14 border-t border-white/[0.14] bg-[#141517] md:mt-[88px]">
          <div className="flex flex-col gap-6 px-5 pt-8 pb-12 md:px-10 md:pt-14 md:pb-[72px]">
            <div className="flex items-baseline gap-3">
              <h2 className="titulo text-[26px] text-gris">Eventos pasados</h2>
              <span className="text-sm text-gris">{cuenta(pas.length)}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-5">
              {pas.slice(0, visibles).map((e) => (
                <div key={e.id} className="flex flex-col gap-3">
                  <Link href={`/eventos/${e.slug}`} aria-label={e.nombre} className="group relative block aspect-[3/4] overflow-hidden rounded-[10px] bg-[#1F2124]">
                    <Foto src={e.foto} nombre={e.nombre} />
                    <span className="absolute top-3 left-3 rounded-full bg-negro px-2.5 py-[5px] text-[11px] font-bold tracking-[0.1em] text-blanco">
                      FINALIZADO
                    </span>
                  </Link>
                  <div className="flex flex-nowrap items-center gap-1.5 md:flex-wrap md:gap-2">
                    <span className="whitespace-nowrap rounded-full border border-white/[0.14] px-[5px] py-0.5 text-[9px] font-bold tracking-[0.08em] text-gris md:border-[1.5px] md:px-[7px] md:py-[3px] md:text-[11px] md:tracking-[0.1em]">
                      {e.etiqueta}
                    </span>
                    <span className="whitespace-nowrap text-[11px] font-semibold text-gris md:text-[13px]">{e.fecha}</span>
                  </div>
                  <span className="text-[19px] leading-tight font-extrabold text-gris">{e.nombre}</span>
                  <Link href={`/eventos/${e.slug}`} className="flex h-11 items-center gap-2 self-start text-sm font-bold">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <circle cx="9" cy="10" r="2" />
                      <path d="M21 16l-5-5-8 8" />
                    </svg>
                    Ver fotos y vídeo
                  </Link>
                </div>
              ))}
            </div>
            {pas.length > visibles && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibles((v) => v + POR_PAGINA)}
                  className="h-[52px] cursor-pointer rounded-full border-[1.5px] border-blanco bg-transparent px-8 text-[15px] font-bold text-blanco"
                >
                  Ver más eventos pasados
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
