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
        <section className="flex flex-col gap-6 bg-negro px-5 py-14 text-blanco md:px-12 lg:min-h-screen">
          <Link href="/membership" className="text-sm font-semibold text-gris hover:text-blanco">
            ← Volver a Membership
          </Link>
          <span className="text-xs font-bold tracking-[0.16em] text-verde">SOLICITUD DE ADMISIÓN</span>
          <h1 className="titulo text-5xl md:text-7xl">Preséntate</h1>
          <p className="text-lg text-gris">Cuéntanos quién eres y qué conduces. Te responderemos en persona.</p>
          <p className="mt-auto border-t border-white/10 pt-6 text-sm text-gris">
            ¿Ya has recibido tu invitación? Entra en la app con ese mismo email.
          </p>
        </section>
        <section className="px-5 py-14 md:px-12">
          <FormularioAdmision eventos={opciones} />
        </section>
      </main>
      <Pie />
    </>
  );
}
