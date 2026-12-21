import Link from "next/link";
import { BadgePercent, CarFront, ChevronRight, FolderOpen, Images, Newspaper, Route, UsersRound } from "lucide-react";
import { LogoApp } from "@/components/app/barra";
import { CabeceraClub } from "@/components/app/club";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "El Club · SIX2SIX" };

const SECCIONES = [
  { href: "/app/sixters", titulo: "Sixters", texto: "Nuevos miembros y rangos", icono: UsersRound },
  { href: "/app/coches", titulo: "Coches", texto: "Los últimos coches subidos · En venta", icono: CarFront },
  { href: "/app/rutas", titulo: "Rutas", texto: "Todas las rutas con su track", icono: Route },
  { href: "/app/contenidos", titulo: "Contenidos", texto: "Fotos y vídeos de cada evento en Drive", icono: FolderOpen },
  { href: "/app/ventajas", titulo: "Ventajas", texto: "Descuentos y beneficios de nuestros partners", icono: BadgePercent },
  { href: "/app/news", titulo: "News", texto: "Crónicas y noticias", icono: Newspaper },
  { href: "/app/redes", titulo: "En redes", texto: "Instagram, YouTube y TikTok", icono: Images },
];

export default function Club() {
  return (
    <main className={PANTALLA}>
      <div className="flex min-h-11 items-center px-5 pt-[max(env(safe-area-inset-top),16px)]">
        <LogoApp alto={16} />
      </div>
      <div className="pt-3.5">
        <CabeceraClub eyebrow="Comunidad SIX2SIX" titulo="El Club" />
      </div>
      <nav aria-label="El Club" className="flex flex-col gap-2.5 px-5 pt-6">
        {SECCIONES.map((s) => {
          const Icono = s.icono;
          return (
            <Link key={s.href} href={s.href} className="flex min-h-[84px] items-center gap-4 rounded-[5px] border border-white/[0.08] bg-superficie-oscura px-4 py-3.5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-negro text-verde">
                <Icono size={28} strokeWidth={1.8} aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="titulo text-[19px] leading-[1.05]">{s.titulo}</span>
                <span className="text-[13px] text-gris">{s.texto}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-[#6B7075]" aria-hidden />
            </Link>
          );
        })}
      </nav>
    </main>
  );
}
