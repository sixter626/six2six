"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Car, House, UsersRound, UserRound } from "lucide-react";

const PESTANAS = [
  { href: "/app", label: "Inicio", icono: House },
  { href: "/app/eventos", label: "Eventos", icono: CalendarDays },
  { href: "/app/club", label: "Club", icono: UsersRound },
  { href: "/app/garaje", label: "Garaje", icono: Car },
  { href: "/app/perfil", label: "Perfil", icono: UserRound },
];

export function NavInferior() {
  return <Pestanas actual={activa(usePathname())} />;
}

// News, Sixters, Coches, Rutas… viven dentro del Club.
const DEL_CLUB = ["/app/news", "/app/sixters", "/app/coches", "/app/rutas", "/app/contenidos", "/app/ventajas", "/app/redes"];

function activa(ruta: string) {
  if (DEL_CLUB.some((r) => ruta === r || ruta.startsWith(r + "/"))) return "/app/club";
  return PESTANAS.filter((p) => ruta === p.href || (p.href !== "/app" && ruta.startsWith(p.href + "/"))).sort((a, b) => b.href.length - a.href.length)[0]
    ?.href;
}

/** Barra inferior fija. Sin ruta (mientras carga) no marca ninguna. */
export function Pestanas({ actual }: { actual?: string }) {
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-negro/[0.97] px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),10px)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-[560px]">
        {PESTANAS.map((p) => {
          const Icono = p.icono;
          const sel = p.href === actual;
          return (
            <Link
              key={p.href}
              href={p.href}
              aria-current={sel ? "page" : undefined}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] ${sel ? "font-bold text-blanco" : "font-medium text-[#8A9096]"}`}
            >
              <Icono size={22} strokeWidth={1.8} aria-hidden />
              {p.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
