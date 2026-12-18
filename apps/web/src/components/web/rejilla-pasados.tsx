"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

export type Pasado = { id: string; slug: string; nombre: string; fecha: string; foto: string | null; paises?: { nombre: string; bandera: string | null }[] };

// Rejilla de eventos pasados (como en Eventos): foto destacada a todo color, FINALIZADO,
// fecha y "Ver fotos y vídeo". 6 por fila en escritorio, 2 en móvil, y "Ver más" de 18 en 18.
export function RejillaPasados({ titulo, items, porPagina = 18, encima }: { titulo: string; items: Pasado[]; porPagina?: number; encima?: ReactNode }) {
  const [visibles, setVisibles] = useState(porPagina);
  const cuenta = `${items.length} ${items.length === 1 ? "edición" : "ediciones"}`;
  return (
    <section className="border-t border-white/[0.14] bg-[#141517]">
      <div className="flex flex-col gap-6 px-5 pt-8 pb-12 md:px-10 md:pt-14 md:pb-[72px]">
        {encima}
        <div className="flex items-baseline gap-3">
          <h2 className="titulo text-[26px]">{titulo}</h2>
          <span className="text-sm text-gris">{cuenta}</span>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-6">
          {items.slice(0, visibles).map((e) => (
            <div key={e.id} className="flex flex-col gap-3">
              <Link href={`/eventos/${e.slug}`} aria-label={e.nombre} className="group relative block aspect-[3/4] overflow-hidden rounded-[10px] bg-[#1F2124]">
                {e.foto && (
                  <Image
                    src={e.foto}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 17vw, 50vw"
                    unoptimized={!e.foto.includes(".supabase.co/")}
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                )}
                <span className="absolute top-3 left-3 rounded-full bg-negro px-2.5 py-[5px] text-[11px] font-bold tracking-[0.1em] text-blanco">FINALIZADO</span>
              </Link>
              <span className="text-[11px] font-semibold text-gris md:text-[13px]">{e.fecha}</span>
              <span className="titulo text-[26px] leading-none">{e.nombre}</span>
              {e.paises?.length ? (
                <ul className="flex flex-wrap gap-x-2.5 gap-y-1.5" aria-label="Países visitados">
                  {e.paises.map((p) => (
                    <li key={p.nombre} className="inline-flex items-center gap-1.5 text-[11px] text-gris md:text-xs">
                      {p.bandera ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.bandera} alt="" width={16} height={12} loading="lazy" className="block h-3 w-4 rounded-[2px] object-cover" />
                      ) : null}
                      {p.nombre}
                    </li>
                  ))}
                </ul>
              ) : null}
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
        {items.length > visibles && (
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={() => setVisibles((v) => v + porPagina)}
              className="h-[52px] cursor-pointer rounded-full border-[1.5px] border-blanco bg-transparent px-8 text-[15px] font-bold text-blanco"
            >
              Ver más ediciones
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
