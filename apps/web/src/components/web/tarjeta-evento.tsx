import Image from "next/image";
import Link from "next/link";
import type { Evento } from "@/lib/eventos";
import { etiquetaTipo } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";

export function TarjetaEvento({
  e,
  pasado = false,
  oscuro = false,
  base = "/eventos",
}: {
  e: Evento;
  pasado?: boolean;
  oscuro?: boolean;
  base?: string;
}) {
  // Eventos pasados: siempre la foto destacada. Próximos: el póster vertical (o la foto destacada si no hay).
  const destacada = e.hero_tipo === "imagen" ? e.hero_url : null;
  const foto = pasado ? (destacada ?? e.poster_url) : (e.poster_url ?? destacada);
  return (
    <Link href={`${base}/${e.slug}`} className="group flex flex-col gap-3">
      <span className={`relative block aspect-[3/4] overflow-hidden rounded-[10px] ${oscuro ? "bg-superficie-oscura" : "bg-superficie"}`}>
        {foto ? (
          <Image
            src={foto}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            unoptimized={!foto.includes(".supabase.co/")}
            className={`object-cover transition duration-500 group-hover:scale-[1.03]`}
          />
        ) : (
          <span className="absolute inset-0 flex flex-col justify-between bg-negro p-5 text-blanco">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/six2six-monograma-blanco.svg" alt="" width={28} height={28} className="opacity-60" />
            <span className="titulo text-2xl leading-none md:text-3xl">{e.titulo}</span>
          </span>
        )}
        {pasado && (
          <span className="absolute right-3 top-3 rounded-full bg-negro px-3 py-1 text-[11px] font-bold tracking-[0.1em] text-blanco">
            FINALIZADO
          </span>
        )}
      </span>
      <span className="flex items-center gap-2">
        <span className="rounded-full bg-verde px-2.5 py-0.5 text-[10px] font-bold tracking-[0.1em] text-blanco uppercase">
          {etiquetaTipo(e.tipo)}
        </span>
        <span className={`text-xs font-semibold ${oscuro ? "text-gris" : "text-gris-oscuro"}`}>
          {fechaEvento(e.fecha_inicio, e.fecha_fin)}
        </span>
      </span>
      <span className="text-lg leading-tight font-bold">{e.titulo}</span>
      <span className="text-sm font-bold underline-offset-4 group-hover:underline">Ver evento</span>
    </Link>
  );
}
