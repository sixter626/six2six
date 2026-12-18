import Link from "next/link";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { eventosWeb, etiquetaTipo } from "@/lib/eventos";
import { mesEvento } from "@/lib/fechas";
import { FormularioAdmision } from "./formulario";

export const metadata = { title: "Solicitud de admisión · SIX2SIX" };

export default async function Admision() {
  const { proximos } = await eventosWeb();
  const opciones = proximos.slice(0, 8).map((e) => ({
    slug: e.slug,
    nombre: e.titulo,
    tipo: e.tipo,
    meta: `${etiquetaTipo(e.tipo)} · ${mesEvento(e.fecha_inicio).toLowerCase().replace(/^./, (c) => c.toUpperCase())}`,
  }));
  return (
    <>
      <Cabecera solida />
      <main className="grid lg:grid-cols-[2fr_3fr]">
        <section className="relative flex flex-col gap-6 bg-negro px-5 py-14 text-blanco md:px-10 lg:min-h-screen">
          {/* Foto de fondo: Europe Tour 2026 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/admision/presentate.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0.85)_0%,rgba(11,11,12,0.55)_35%,rgba(11,11,12,0.15)_60%,rgba(11,11,12,0.85)_100%)]" />
          <Link href="/membership" className="relative text-sm font-semibold text-[#D7DADD] hover:text-blanco">
            ← Volver a Membership
          </Link>
          <span className="relative text-xs font-bold tracking-[0.16em] text-verde">SOLICITUD DE ADMISIÓN</span>
          <h1 className="titulo relative text-[44px] leading-[0.95] md:text-[60px]">Preséntate</h1>
          <p className="relative text-lg text-[#D7DADD]">Cuéntanos quién eres y qué conduces. Te responderemos en persona.</p>
          <p className="relative mt-auto border-t border-white/20 pt-6 text-sm text-[#D7DADD]">
            ¿Ya has recibido tu invitación? Entra en la app con ese mismo email.
          </p>
        </section>
        <section className="px-5 py-14 md:px-10">
          <FormularioAdmision eventos={opciones} />
        </section>
      </main>
      <Pie />
    </>
  );
}
