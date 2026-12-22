import { Suspense } from "react";
import { exigirMiembro } from "@/lib/app";
import { fechaCorta } from "@/lib/fechas";
import { BarraApp } from "@/components/app/barra";
import { CAJA, PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Facturas · SIX2SIX" };

async function Facturas() {
  const { supabase, perfil } = await exigirMiembro();
  const { data } = await supabase.from("facturas").select("*").eq("perfil_id", perfil.id).order("created_at", { ascending: false });
  if (!data?.length) return <p className={`${CAJA} p-4 text-[13px] text-[#B4B8BC]`}>Aquí aparecerán las facturas de tu Membership Anual y de tus inscripciones.</p>;
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {data.map((f) => (
        <li key={f.id} className={`${CAJA} flex items-center justify-between gap-3 p-4`}>
          <span className="flex flex-col gap-0.5">
            <span className="font-semibold">{f.numero ? `Factura ${f.numero}` : "Factura"}</span>
            <span className="text-[13px] text-gris">
              {fechaCorta(f.emitida_en ?? f.created_at)} · {f.origen === "membership" ? "Membership Anual" : "Inscripción"}
            </span>
          </span>
          <span className="flex flex-col items-end gap-0.5">
            <span className="text-sm">{`${Number(f.importe).toFixed(2).replace(".", ",")} €`}</span>
            {f.holded_document_id ? (
              <a href={`/app/perfil/facturas/${f.id}/pdf`} target="_blank" rel="noopener" className="text-sm font-semibold text-verde">
                Descargar PDF
              </a>
            ) : (
              <span className="text-xs text-gris">En preparación</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function PaginaFacturas() {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/perfil" titulo="Facturas" />
      <div className="px-5 pt-4">
        <Suspense fallback={null}>
          <Facturas />
        </Suspense>
      </div>
    </main>
  );
}
