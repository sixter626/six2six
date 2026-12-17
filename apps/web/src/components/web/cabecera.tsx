import Link from "next/link";
import { enlaceEuropeTour } from "@/lib/eventos";

const MENU = [
  { href: "/eventos", label: "Eventos" },
  { href: "/news", label: "News" },
  { href: "https://shop.6to6motor.com", label: "Shop" },
];
export const SOBRE = [
  { href: "/que-es-6to6", label: "Qué es 6to6", texto: "La Comunidad del Automóvil Deportivo." },
  { href: "/historia", label: "Historia", texto: "20 años y 15 Europe Tours, edición a edición." },
  { href: "/sponsors", label: "Sponsors y Partners", texto: "Las marcas que nos acompañan." },
];
// Europe Tour: la próxima edición se calcula (enlaceEuropeTour); las otras dos son páginas fijas
export const EUROPE_TOUR = (proxima: string) => [
  { href: proxima, label: "Próxima edición", texto: "La siguiente salida del Europe Tour." },
  { href: "/europe-tour/que-es-et", label: "Qué es ET", texto: "Llegar antes no es lo que cuenta." },
  { href: "/europe-tour/ediciones-pasadas", label: "Ediciones pasadas", texto: "Todas las ediciones, año a año." },
];

function Desplegable({ titulo, items, ancho }: { titulo: string; items: { href: string; label: string; texto: string }[]; ancho: string }) {
  return (
    <details className="group relative">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 hover:opacity-90">
        {titulo}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition group-open:rotate-180">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className={`absolute left-1/2 top-9 z-30 grid -translate-x-1/2 gap-px bg-white/10 shadow-2xl ${ancho}`}>
        {items.map((s) => (
          <Link key={s.label} href={s.href} className="flex flex-col gap-1 bg-negro p-5 hover:bg-superficie-oscura">
            <span className="font-bold">{s.label}</span>
            <span className="text-sm font-normal text-gris">{s.texto}</span>
          </Link>
        ))}
      </div>
    </details>
  );
}

// Cabecera sobre el hero (transparente) o sólida en páginas sin hero.
// Mismas medidas que la cabecera de la Home (canvas): escritorio 22px 40px, logo 28px,
// menú a 14px con 28px de separación y botón verde de 44px; móvil 16px 20px, logo 24px y hamburguesa a /menu.
export async function Cabecera({ solida = false }: { solida?: boolean }) {
  const europeTour = await enlaceEuropeTour();
  return (
    <header className={`${solida ? "relative bg-negro" : "absolute inset-x-0 top-0 z-20"} text-blanco`}>
      <div className="flex flex-wrap items-center justify-between gap-5 px-5 py-4 md:px-10 md:py-[22px]">
        <Link href="/" aria-label="SIX2SIX · Inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={130} height={30} className="block h-6 w-auto md:h-7" />
        </Link>
        <nav aria-label="Principal" className="hidden flex-wrap gap-7 text-sm font-semibold md:flex">
          <Link href={MENU[0].href} className="hover:opacity-90">
            {MENU[0].label}
          </Link>
          <Desplegable titulo="Europe Tour" items={EUROPE_TOUR(europeTour)} ancho="w-[300px] grid-cols-1" />
          <Desplegable titulo="Sobre 6to6" items={SOBRE} ancho="w-[300px] grid-cols-1" />
          {MENU.slice(1).map((m) => (
            <Link key={m.label} href={m.href} className="hover:opacity-90" {...(m.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="hidden gap-2.5 md:flex">
          <Link href="/membership" className="flex h-11 items-center rounded-full bg-verde px-5 text-sm font-bold text-blanco">
            Hazte miembro
          </Link>
        </div>
        <Link href="/menu" aria-label="Abrir menú" className="-mr-2.5 flex h-11 w-11 items-center justify-center md:hidden">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </Link>
      </div>
    </header>
  );
}
