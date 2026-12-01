import Link from "next/link";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";

export const metadata = { title: "Solicitud de admisión · SIX2SIX" };

export default function Admision() {
  return (
    <>
      <div className="bg-negro text-blanco">
        <Cabecera solida />
        <div className="px-5 pb-20 pt-10 md:px-12 md:pt-16">
          <h1 className="titulo max-w-3xl text-5xl md:text-[80px]">Solicitud de admisión</h1>
          <p className="mt-5 max-w-xl text-lg text-gris">El formulario estará disponible muy pronto.</p>
          <Link href="/eventos" className="mt-8 inline-flex rounded-full bg-verde px-8 py-4 font-bold">
            Ver eventos
          </Link>
        </div>
      </div>
      <Pie />
    </>
  );
}
