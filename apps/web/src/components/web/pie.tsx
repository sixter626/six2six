import Link from "next/link";

export function Pie() {
  const anio = 2026;
  return (
    <footer className="bg-negro px-5 py-14 text-blanco md:px-12">
      <div className="mx-auto flex max-w-[1344px] flex-wrap justify-between gap-10">
        <div className="flex max-w-sm flex-col gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={150} height={34} />
          <p className="text-gris">Comunidad de entusiastas de los supercars organizada por 6to6 Motor desde 2006.</p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold tracking-[0.14em] text-gris">COMUNIDAD</span>
            <Link href="/membership">Hazte miembro</Link>
            <Link href="/que-es-6to6">Qué es 6to6</Link>
            <Link href="/historia">Historia</Link>
            <Link href="/sponsors">Sponsors</Link>
          </div>
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold tracking-[0.14em] text-gris">EVENTOS</span>
            <Link href="/eventos">Eventos</Link>
            <Link href="/eventos?tipo=tour">Europe Tour</Link>
            <Link href="/news">News</Link>
          </div>
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold tracking-[0.14em] text-gris">CONTACTO</span>
            <Link href="/contacto">Contacto</Link>
            <Link href="#">Shop</Link>
            <Link href="/legal">Aviso legal</Link>
            <Link href="/legal?doc=cookies">Cookies</Link>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-[1344px] border-t border-white/10 pt-6 text-xs text-gris">© {anio} 6to6 Motor</p>
    </footer>
  );
}
