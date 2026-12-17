import Link from "next/link";
import { enlaceEuropeTour } from "@/lib/eventos";

// Pie igual que el de la Home (canvas "SIX2SIX — Web pública"):
// escritorio 56px 40px, móvil 32px 20px, a ancho completo y alineado con el resto de la página.
export async function Pie() {
  const europeTour = await enlaceEuropeTour();
  const columnas: { titulo: string; enlaces: [string, string][] }[] = [
    { titulo: "Comunidad", enlaces: [["/membership", "Hazte miembro"], ["/historia", "Historia"]] },
    { titulo: "Eventos", enlaces: [["/eventos", "Eventos"], [europeTour, "Europe Tour"], ["/eventos", "Media"]] },
    { titulo: "Contacto", enlaces: [["/contacto", "Contacto"], ["https://shop.6to6motor.com", "Shop"], ["/legal", "Aviso legal"]] },
  ];
  return (
    <footer className="bg-negro text-blanco">
      <div className="flex flex-wrap justify-between gap-7 px-5 py-8 md:gap-12 md:px-10 md:py-14">
        <div className="flex max-w-[320px] flex-col gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={92} height={21} className="block h-[21px] w-auto" />
          <span className="text-sm leading-normal text-[#B4B8BC]">Comunidad de entusiastas de los supercars organizada por 6to6 Motor desde 2006.</span>
        </div>
        <div className="flex flex-wrap gap-8 text-sm md:gap-16">
          {columnas.map((c) => (
            <div key={c.titulo} className="flex flex-col gap-2.5">
              <span className="font-bold text-verde">{c.titulo}</span>
              {c.enlaces.map(([href, label]) => (
                <Link key={label} href={href} className="text-[#E4E6E8]" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
