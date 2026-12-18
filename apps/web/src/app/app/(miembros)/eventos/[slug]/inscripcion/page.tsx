import { Suspense } from "react";
import { notFound } from "next/navigation";
import { exigirMiembro } from "@/lib/app";
import { etiquetaTipo } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";
import { BarraApp } from "@/components/app/barra";
import { CAJA, PANTALLA, TEXTO, TITULO } from "@/components/app/estilos";

export const metadata = { title: "Inscripción · SIX2SIX" };

// Inscripción: se completa cuando conectemos Stripe (tarifa, acompañantes, coche, factura y pago).
async function Inscripcion({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase } = await exigirMiembro();
  const { data: e } = await supabase.from("eventos").select("titulo, tipo, fecha_inicio, fecha_fin").eq("slug", slug).eq("publicado", true).maybeSingle();
  if (!e) notFound();
  return (
    <div className="flex flex-col gap-6 px-5 pt-4">
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-semibold tracking-[0.2em] text-gris uppercase">
          {etiquetaTipo(e.tipo)} · {fechaEvento(e.fecha_inicio, e.fecha_fin)}
        </span>
        <h1 className={TITULO}>{e.titulo}</h1>
      </div>
      <div className={`${CAJA} flex flex-col gap-2 p-[18px]`}>
        <span className="font-semibold">Inscripción desde la app</span>
        <p className={`${TEXTO} m-0 text-sm`}>
          Muy pronto podrás elegir tarifa, acompañantes y coche de tu garaje, y pagar aquí mismo. Mientras tanto, escribe al equipo para reservar tu plaza.
        </p>
        <a href="/contacto" className="flex min-h-11 items-center self-start text-sm font-semibold text-verde">
          Contactar con el equipo
        </a>
      </div>
    </div>
  );
}

export default function PaginaInscripcion({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className={PANTALLA}>
      <Suspense fallback={null}>
        <BarraInscripcion params={params} />
        <Inscripcion params={params} />
      </Suspense>
    </main>
  );
}

async function BarraInscripcion({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BarraApp atras={`/app/eventos/${slug}`} titulo="Inscripción" />;
}
