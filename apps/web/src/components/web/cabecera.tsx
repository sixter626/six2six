import Link from "next/link";
import { enlaceEuropeTour, eventosWeb, etiquetaTipo, type Evento } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";
import { NavMegamenu, type DatosMegamenu, type TarjetaMenu } from "./megamenu";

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

const esET = (e: Evento) => e.serie === "et" || e.serie === "europe-tour" || /^europe tour/i.test(e.titulo);
const fotoDe = (e: Evento) => (e.hero_tipo === "imagen" ? e.hero_url : null) ?? e.poster_url;
const tarjeta = (e: Evento, titulo = e.titulo): TarjetaMenu => ({
  href: `/eventos/${e.slug}`,
  titulo,
  meta: `${fechaEvento(e.fecha_inicio, e.fecha_fin)} · ${etiquetaTipo(e.tipo)}`,
  etiqueta: etiquetaTipo(e.tipo).toUpperCase(),
  foto: fotoDe(e),
  video: e.hero_tipo === "video" ? e.hero_url : null,
  esPoster: !(e.hero_tipo === "imagen" && e.hero_url),
});

// Datos del megamenú: próximos eventos y Europe Tour (los mismos que ven Eventos y Ediciones pasadas).
async function datosMegamenu(): Promise<DatosMegamenu> {
  const [{ proximos, pasados }, enlaceET] = await Promise.all([eventosWeb(), enlaceEuropeTour()]);
  const et = proximos.find(esET);
  const anio = (e: Evento) => String(new Date(e.fecha_inicio).getFullYear());
  return {
    proximo: proximos[0] ? tarjeta(proximos[0]) : null,
    siguientes: proximos.slice(1, 4).map((e) => ({ ...tarjeta(e), meta: fechaEvento(e.fecha_inicio, e.fecha_fin), foto: e.poster_url ?? fotoDe(e) })),
    proximaET: et ? { ...tarjeta(et), meta: fechaEvento(et.fecha_inicio, et.fecha_fin) } : null,
    ediciones: pasados.filter(esET).slice(0, 4).map((e) => ({ ...tarjeta(e, anio(e)), meta: e.subtitulo ?? fechaEvento(e.fecha_inicio, e.fecha_fin) })),
    enlaceET,
  };
}

// Cabecera sobre el hero (transparente) o sólida en páginas sin hero.
// Mismas medidas que la cabecera de la Home (canvas): escritorio 22px 40px, logo 28px,
// menú a 14px con 28px de separación y botón verde de 44px; móvil 16px 20px, logo 24px y hamburguesa a /menu.
export async function Cabecera({ solida = false }: { solida?: boolean }) {
  const datos = await datosMegamenu();
  return (
    <header className={`${solida ? "relative z-30 bg-negro" : "absolute inset-x-0 top-0 z-30"} text-blanco has-[[aria-expanded=true]]:bg-negro`}>
      <div className="relative z-[2] flex flex-wrap items-center justify-between gap-5 px-5 py-4 md:px-10 md:py-[22px]">
        <Link href="/" aria-label="SIX2SIX · Inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={130} height={30} className="block h-6 w-auto md:h-7" />
        </Link>
        <NavMegamenu d={datos} enlaces={MENU} />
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
