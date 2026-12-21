import { Suspense } from "react";
import { exigirMiembro } from "@/lib/app";
import { BarraApp } from "@/components/app/barra";
import { CabeceraClub, Filtros } from "@/components/app/club";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Ventajas · SIX2SIX" };

type Ventaja = { id: string; nombre: string; categoria: string | null; logo_url: string | null; web_url: string | null; ventaja: string; codigo: string | null; condiciones: string | null };

async function Lista({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "" } = await searchParams;
  const { supabase } = await exigirMiembro();
  const { data } = await supabase.rpc("ventajas_partners");
  const todas = (data ?? []) as Ventaja[];
  const categorias = [...new Set(todas.map((v) => v.categoria).filter(Boolean))] as string[];
  const lista = f ? todas.filter((v) => v.categoria === f) : todas;

  return (
    <>
      <CabeceraClub eyebrow="De nuestros partners" titulo="Ventajas" />
      {categorias.length > 1 && (
        <Filtros base="/app/ventajas" actual={f} opciones={[{ valor: "", texto: "Todas" }, ...categorias.map((c) => ({ valor: c, texto: c }))]} />
      )}
      <div className="flex flex-col gap-2.5 px-5 pt-5">
        {lista.map((v) => (
          <div key={v.id} className="flex gap-3.5 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-3.5">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-blanco p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {v.logo_url ? <img src={v.logo_url} alt={v.nombre} className="max-h-full max-w-full object-contain" /> : <span className="text-[10px] font-bold text-negro">{v.nombre}</span>}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              {v.categoria && <span className="text-[10px] tracking-[0.16em] text-gris uppercase">{v.categoria}</span>}
              <span className="text-base font-bold">{v.nombre}</span>
              <span className="text-[13px] leading-snug text-[#B4B8BC]">{v.ventaja}</span>
              {v.codigo && (
                <span className="mt-1 self-start rounded-[5px] border border-dashed border-white/35 px-2.5 py-1.5 text-[13px] font-bold tracking-[0.12em] select-all">{v.codigo}</span>
              )}
              {v.condiciones && <span className="text-xs leading-snug text-[#8A9096]">{v.condiciones}</span>}
              {v.web_url && (
                <a href={v.web_url} target="_blank" rel="noopener" className="mt-1 text-[13px] font-semibold text-verde">
                  Ver web
                </a>
              )}
            </span>
          </div>
        ))}
        {lista.length === 0 && <p className="text-[13px] text-gris">Pronto publicaremos las ventajas de nuestros partners.</p>}
      </div>
    </>
  );
}

export default function Ventajas({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/club" />
      <Suspense fallback={null}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
