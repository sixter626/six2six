import Link from "next/link";

const MENU = [
  { href: "/eventos", label: "Eventos" },
  { href: "/eventos?tipo=tour", label: "Europe Tour" },
  { href: "#", label: "Sobre 6to6" },
  { href: "#", label: "News" },
  { href: "#", label: "Shop" },
];

// Cabecera sobre el hero (transparente) o sólida en páginas sin hero.
export function Cabecera({ solida = false }: { solida?: boolean }) {
  return (
    <header
      className={`${solida ? "relative bg-negro" : "absolute inset-x-0 top-0 z-20"} flex items-center justify-between gap-6 px-5 py-5 text-blanco md:px-12`}
    >
      <Link href="/" aria-label="SIX2SIX · Inicio">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={130} height={30} className="h-6 w-auto md:h-7" />
      </Link>
      <nav aria-label="Principal" className="hidden gap-8 text-[15px] font-semibold lg:flex">
        {MENU.map((m) => (
          <Link key={m.label} href={m.href} className="hover:text-verde">
            {m.label}
          </Link>
        ))}
      </nav>
      <Link href="/admision" className="hidden rounded-full border border-blanco/70 px-5 py-2.5 text-sm font-bold hover:bg-blanco hover:text-negro md:inline-flex">
        Hazte miembro
      </Link>
      <details className="relative lg:hidden">
        <summary aria-label="Abrir menú" className="flex h-11 w-11 cursor-pointer list-none items-center justify-center">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
        </summary>
        <nav aria-label="Menú móvil" className="absolute right-0 top-12 flex w-64 flex-col gap-1 bg-negro p-4 shadow-xl">
          {MENU.map((m) => (
            <Link key={m.label} href={m.href} className="px-3 py-3 font-semibold">
              {m.label}
            </Link>
          ))}
          <Link href="/admision" className="mt-2 rounded-full bg-verde px-5 py-3 text-center font-bold">
            Hazte miembro
          </Link>
        </nav>
      </details>
    </header>
  );
}
