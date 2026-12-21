import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CalendarPlus, Check, Hourglass, MessageCircle, Receipt } from "lucide-react";
import { exigirMiembro } from "@/lib/app";
import { etiquetaTipo } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";
import { BOTON_BLANCO, PANTALLA, TEXTO, TITULO } from "@/components/app/estilos";
import { Recargar } from "./recargar";

export const metadata = { title: "Inscripción · SIX2SIX" };

const FILA = "flex min-h-[60px] items-center gap-3.5 rounded-[5px] border border-white/10 bg-superficie-oscura px-4 text-[15px] font-semibold";

async function Confirmado({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, perfil } = await exigirMiembro();
  const { data: e } = await supabase.from("eventos").select("id, titulo, tipo, fecha_inicio, fecha_fin").eq("slug", slug).maybeSingle();
  if (!e) notFound();
  const { data: i } = await supabase
    .from("inscripciones")
    .select("estado, acompanantes, posicion_espera, coches(marca, modelo)")
    .eq("evento_id", e.id)
    .eq("perfil_id", perfil.id)
    .maybeSingle();
  if (!i) redirect(`/app/eventos/${slug}/inscripcion`);
  const cabecera = (
    <span className="text-[11px] font-semibold tracking-[0.2em] text-gris uppercase">
      {etiquetaTipo(e.tipo)} {e.titulo} · {fechaEvento(e.fecha_inicio, e.fecha_fin)}
    </span>
  );

  // Stripe avisa a Supabase en unos segundos tras pagar
  if (i.estado === "pendiente_pago" || i.estado === "oferta") {
    return (
      <div role="status" className="flex flex-col gap-4">
        <Recargar />
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-verde" />
        {cabecera}
        <h1 className={TITULO}>Confirmando tu pago</h1>
        <p className={TEXTO}>Tarda unos segundos. Si has cerrado el pago sin terminar, puedes volver a la inscripción.</p>
        <Link href={`/app/eventos/${slug}/inscripcion`} className="text-sm font-semibold text-verde">
          Volver a la inscripción
        </Link>
      </div>
    );
  }

  if (i.estado === "lista_espera") {
    return (
      <div className="flex flex-col gap-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-superficie-oscura">
          <Hourglass size={28} />
        </span>
        <div className="flex flex-col gap-3">
          {cabecera}
          <h1 className={TITULO}>Estás en la lista de espera</h1>
          <p className={TEXTO}>
            Posición {i.posicion_espera ?? "—"}. No te hemos cobrado nada. Si se libera una plaza te avisaremos y tendrás 48 h para confirmarla.
          </p>
        </div>
        <Link href="/app" className={BOTON_BLANCO}>
          Volver al inicio
        </Link>
      </div>
    );
  }

  if (i.estado !== "pagada") redirect(`/app/eventos/${slug}`);
  const { data: privado } = await supabase.from("evento_privado").select("whatsapp_grupo_url").eq("evento_id", e.id).maybeSingle();
  const coche = i.coches as unknown as { marca: string; modelo: string } | null;
  const detalle = [coche ? `con tu ${coche.marca} ${coche.modelo}` : "", i.acompanantes ? `y ${i.acompanantes === 1 ? "un acompañante" : `${i.acompanantes} acompañantes`}` : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-6">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-verde text-negro">
        <Check size={30} strokeWidth={3} />
      </span>
      <div className="flex flex-col gap-3">
        {cabecera}
        <h1 className={TITULO}>Estás dentro</h1>
        <p className={TEXTO}>Tu plaza {detalle} está confirmada. Te enviaremos el roadbook la semana del evento.</p>
      </div>
      <div className="flex flex-col gap-2.5">
        {privado?.whatsapp_grupo_url && (
          <a href={privado.whatsapp_grupo_url} target="_blank" rel="noopener" className={FILA}>
            <MessageCircle size={20} className="text-verde" /> Unirme al grupo de WhatsApp
          </a>
        )}
        <a href={`/app/eventos/${slug}/calendario`} className={FILA}>
          <CalendarPlus size={20} className="text-gris" /> Añadir al calendario
        </a>
        <Link href="/app/perfil/facturas" className={FILA}>
          <Receipt size={20} className="text-gris" /> Ver factura
        </Link>
      </div>
      <Link href="/app" className={BOTON_BLANCO}>
        Volver al inicio
      </Link>
    </div>
  );
}

export default function PaginaConfirmado({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className={`${PANTALLA} px-6 pt-[max(env(safe-area-inset-top),56px)] pb-10`}>
      <Suspense fallback={null}>
        <Confirmado params={params} />
      </Suspense>
    </main>
  );
}
