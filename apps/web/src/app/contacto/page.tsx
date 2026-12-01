import { Suspense } from "react";
import Link from "next/link";
import { CabeceraPagina, Pagina } from "@/components/web/pagina";
import { FormularioContacto } from "./formulario";

export const metadata = { title: "Contacto · SIX2SIX" };

const ASUNTOS: Record<string, string> = { sponsors: "Sponsors y colaboraciones", insider: "Sixter Insider", prensa: "Prensa" };

async function Formulario({ searchParams }: { searchParams: Promise<{ asunto?: string }> }) {
  const { asunto } = await searchParams;
  return <FormularioContacto asuntoInicial={ASUNTOS[asunto ?? ""] ?? "Información general"} />;
}

export default function Contacto({ searchParams }: { searchParams: Promise<{ asunto?: string }> }) {
  return (
    <Pagina>
      <CabeceraPagina antetitulo="CONTACTO" titulo="Hablemos" entradilla="Información general, colaboraciones o prensa. Te respondemos lo antes posible." />
      <main className="mx-auto grid max-w-[1440px] gap-14 px-5 py-14 md:px-12 md:py-20 lg:grid-cols-[1fr_2fr]">
        <dl className="flex flex-col gap-6">
          {[
            ["EMAIL", "[EMAIL]@6to6motor.com"],
            ["TELÉFONO", "+34 [TELÉFONO]"],
            ["HORARIO", "[L–V · HH:MM–HH:MM]"],
            ["REDES", "Instagram · YouTube · Facebook"],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className="text-xs font-bold tracking-[0.16em] text-gris-oscuro">{k}</dt>
              <dd className="text-lg font-semibold">{v}</dd>
            </div>
          ))}
          <p className="mt-4 border-t border-linea pt-6 text-gris-oscuro">
            ¿Quieres formar parte de la comunidad?{" "}
            <Link href="/admision" className="font-bold text-verde-texto">
              Solicita tu admisión
            </Link>
            .
          </p>
        </dl>
        <Suspense fallback={null}>
          <Formulario searchParams={searchParams} />
        </Suspense>
      </main>
    </Pagina>
  );
}
