import Link from "next/link";
import type { Post } from "@/lib/contenido";
import { CATEGORIAS } from "@/lib/contenido";
import { fechaEvento } from "@/lib/fechas";

export function TarjetaNews({ p, oscuro = false }: { p: Post; oscuro?: boolean }) {
  return (
    <Link href={`/news/${p.slug}`} className="group flex flex-col gap-3">
      <span className={`relative block aspect-[4/3] overflow-hidden ${oscuro ? "bg-superficie-oscura" : "bg-superficie"}`}>
        {p.portada_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.portada_url} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        )}
        {p.exclusivo && (
          <span className="absolute left-3 top-3 rounded-full bg-negro px-3 py-1 text-[10px] font-bold tracking-[0.1em] text-blanco">MIEMBROS</span>
        )}
      </span>
      <span className={`flex gap-2 text-xs font-bold tracking-[0.1em] ${oscuro ? "text-gris" : "text-gris-oscuro"}`}>
        <span className="text-verde">{CATEGORIAS[p.categoria]?.toUpperCase()}</span>
        <span>{fechaEvento(p.publicado_en)}</span>
      </span>
      <span className="text-lg leading-tight font-bold group-hover:underline">{p.titulo}</span>
    </Link>
  );
}
