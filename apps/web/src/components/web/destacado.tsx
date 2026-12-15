import Image from "next/image";
import Link from "next/link";
import { Cabecera } from "./cabecera";
import type { Evento } from "@/lib/eventos";

// Evento destacado en una card (no a sangre), con los mismos márgenes que el resto de la página.
// Muestra el hero del evento: vídeo si lo tiene; si no, su foto (o el póster).
// Se usa en Eventos (el próximo tour) y en Europe Tour · Ediciones pasadas (la última edición).
export function Destacado({ e, sello, meta, titulo }: { e: Evento; sello: string; meta: string; titulo?: string }) {
  const foto = (e.hero_tipo === "imagen" ? e.hero_url : null) ?? e.poster_url;
  const video = e.hero_tipo === "video" ? e.hero_url : null;
  return (
    <section className="bg-negro text-blanco">
      <Cabecera solida />
      <div className="px-5 md:px-10">
        <div className="relative flex h-[480px] items-end overflow-hidden rounded-[10px] bg-[#1F2124] md:h-[560px]">
          {video ? (
            <video src={video} poster={foto ?? undefined} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            foto && <Image src={foto} alt="" fill priority sizes="100vw" unoptimized={!foto.includes(".supabase.co/")} className="object-cover" />
          )}
          <div className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-b from-black/0 to-black/80" />
          <div className="relative flex w-full flex-wrap items-end justify-between gap-8 px-6 pb-7 md:px-12 md:pb-12">
            <div className="flex max-w-[760px] flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-verde px-3 py-1.5 text-xs font-bold tracking-[0.14em]">{sello}</span>
                <span className="text-sm font-semibold text-[#D7DADD]">{meta}</span>
              </div>
              <h1 className="titulo text-[34px] leading-[0.9] md:text-[88px]">{titulo ?? e.titulo}</h1>
            </div>
            <Link href={`/eventos/${e.slug}`} className="flex h-[52px] items-center rounded-full bg-blanco px-7 text-[15px] font-bold text-negro">
              Ver evento
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
