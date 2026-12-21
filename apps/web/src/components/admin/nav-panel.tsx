"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Download,
  Handshake,
  Images,
  History,
  House,
  Inbox,
  LayoutDashboard,
  Newspaper,
  Route,
  Settings,
  UserCog,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

type Seccion = { href: string; label: string; icono: LucideIcon; pronto?: boolean; contador?: "solicitudes" | "inscripciones" };

const GRUPOS: { titulo?: string; secciones: Seccion[] }[] = [
  { secciones: [{ href: "/admin", label: "Resumen", icono: LayoutDashboard }] },
  {
    titulo: "Comunidad",
    secciones: [
      { href: "/admin/solicitudes", label: "Solicitudes", icono: Inbox, contador: "solicitudes" },
      { href: "/admin/miembros", label: "Miembros", icono: UsersRound, pronto: true },
      { href: "/admin/inscripciones", label: "Inscripciones", icono: ClipboardList, contador: "inscripciones" },
    ],
  },
  {
    titulo: "Contenido",
    secciones: [
      { href: "/admin/home", label: "Home", icono: House },
      { href: "/admin/eventos", label: "Eventos", icono: CalendarDays },
      { href: "/admin/news", label: "News", icono: Newspaper },
      { href: "/admin/sponsors", label: "Sponsors", icono: Handshake },
      { href: "/admin/rutas", label: "Rutas", icono: Route },
      { href: "/admin/redes", label: "Redes", icono: Images },
      { href: "/admin/historia", label: "Historia", icono: BookOpen },
    ],
  },
  {
    titulo: "Wix",
    secciones: [
      { href: "/admin/importar", label: "Importar desde Wix", icono: Download },
      { href: "/admin/importar/eventos-pasados", label: "Eventos pasados", icono: History },
    ],
  },
  {
    titulo: "Configuración",
    secciones: [
      { href: "/admin/usuarios", label: "Usuarios", icono: UserCog },
      { href: "/admin/ajustes", label: "Ajustes", icono: Settings, pronto: true },
    ],
  },
];

const TODAS = GRUPOS.flatMap((g) => g.secciones).filter((s) => !s.pronto);

// La sección activa es la de ruta más larga que encaja (así "Eventos pasados" no marca también "Importar").
function activa(ruta: string) {
  return TODAS.filter((s) => ruta === s.href || (s.href !== "/admin" && ruta.startsWith(s.href + "/")))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

export function NavPanel({ solicitudesNuevas = 0, inscripcionesPendientes = 0 }: { solicitudesNuevas?: number; inscripcionesPendientes?: number }) {
  return <NavLista actual={activa(usePathname())} solicitudesNuevas={solicitudesNuevas} inscripcionesPendientes={inscripcionesPendientes} />;
}

// El menú sin leer la ruta: se usa mientras carga, sin ninguna sección marcada.
export function NavLista({
  actual,
  solicitudesNuevas = 0,
  inscripcionesPendientes = 0,
}: {
  actual?: string;
  solicitudesNuevas?: number;
  inscripcionesPendientes?: number;
}) {

  return (
    <nav aria-label="Panel" className="-mx-2 flex gap-1 overflow-x-auto pb-1 md:mx-0 md:flex-col md:gap-5 md:overflow-visible md:pb-0">
      {GRUPOS.map((g, i) => (
        <div key={i} className="flex shrink-0 gap-1 md:flex-col md:gap-0.5">
          {g.titulo && (
            <p className="mb-1 hidden px-3 text-[11px] font-semibold tracking-[0.1em] text-gris uppercase md:block">{g.titulo}</p>
          )}
          {g.secciones.map((s) => {
            const Icono = s.icono;
            const sel = s.href === actual;
            const cuenta = s.contador === "solicitudes" ? solicitudesNuevas : s.contador === "inscripciones" ? inscripcionesPendientes : 0;
            const contenido = (
              <>
                <Icono aria-hidden size={18} strokeWidth={1.75} className={`shrink-0 ${sel ? "text-blanco" : "text-gris"}`} />
                <span className="whitespace-nowrap">{s.label}</span>
                {cuenta > 0 && (
                  <span className="ml-auto rounded-full bg-verde px-2 py-0.5 text-[11px] font-bold text-blanco" aria-label={`${cuenta} pendientes`}>
                    {cuenta}
                  </span>
                )}
                {s.pronto && <span className="ml-auto hidden text-[10px] tracking-[0.06em] uppercase md:inline">Pronto</span>}
              </>
            );
            const base = "flex items-center gap-3 rounded-[10px] border px-3 py-2 text-[14px]";
            return s.pronto ? (
              <span key={s.href} className={`${base} cursor-default border-transparent text-gris/70`} title="Próximamente">
                {contenido}
              </span>
            ) : (
              <Link
                key={s.href}
                href={s.href}
                aria-current={sel ? "page" : undefined}
                className={`${base} font-semibold transition-colors ${
                  sel
                    ? "border-white/10 bg-white/[0.09] text-blanco shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "border-transparent text-blanco/85 hover:bg-white/[0.05] hover:text-blanco"
                }`}
              >
                {contenido}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
