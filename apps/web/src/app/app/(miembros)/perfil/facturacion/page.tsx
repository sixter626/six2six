import { Suspense } from "react";
import { exigirMiembro } from "@/lib/app";
import { BarraApp } from "@/components/app/barra";
import { CAJA, PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Facturación · SIX2SIX" };

async function Fiscales() {
  const { supabase, perfil } = await exigirMiembro();
  const { data } = await supabase
    .from("datos_facturacion")
    .select("id, tipo, nombre_fiscal, nif, direccion, codigo_postal, ciudad, predeterminado")
    .eq("perfil_id", perfil.id)
    .order("predeterminado", { ascending: false });
  if (!data?.length)
    return <p className={`${CAJA} p-4 text-[13px] text-[#B4B8BC]`}>Aún no tienes datos de facturación. Se piden al pagar la Membership Anual o una inscripción.</p>;
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {data.map((f) => (
        <li key={f.id} className={`${CAJA} flex flex-col gap-1 p-4`}>
          <span className="flex items-center justify-between gap-2">
            <span className="font-semibold">{f.nombre_fiscal}</span>
            <span className="text-[11px] font-semibold tracking-[0.12em] text-gris uppercase">{f.tipo}</span>
          </span>
          <span className="text-[13px] text-[#B4B8BC]">{f.nif}</span>
          <span className="text-[13px] text-[#B4B8BC]">
            {f.direccion}, {f.codigo_postal} {f.ciudad}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function PaginaFacturacion() {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/perfil" titulo="Perfiles de facturación" />
      <div className="px-5 pt-4">
        <Suspense fallback={null}>
          <Fiscales />
        </Suspense>
      </div>
    </main>
  );
}
