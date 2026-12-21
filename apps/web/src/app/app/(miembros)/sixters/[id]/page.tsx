import { Suspense } from "react";
import { notFound } from "next/navigation";
import { exigirMiembro, nombreCompleto } from "@/lib/app";
import { cochesClub, directorio, iniciales } from "@/lib/club";
import { BarraApp } from "@/components/app/barra";
import { Avatar, EnVenta, InsigniaRango, TituloSeccion } from "@/components/app/club";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Sixter · SIX2SIX" };

async function Ficha({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await exigirMiembro();
  const s = (await directorio(supabase)).find((x) => x.id === id);
  if (!s) notFound();
  const [coches, { data: ficha }] = await Promise.all([cochesClub(supabase, { perfil: id }), supabase.rpc("ficha_sixter", { p: id })]);
  const datos = (ficha ?? { eventos: 0, europe_tours: [] }) as { eventos: number; europe_tours: number[] };
  const desde = s.miembro_desde ? new Date(s.miembro_desde).getFullYear() : null;

  return (
    <>
      <div className="flex flex-col items-center gap-2.5 px-5 text-center">
        <Avatar url={s.avatar_url} iniciales={iniciales(s)} tam={96} borde />
        <h1 className="titulo text-[26px] leading-none">{nombreCompleto(s)}</h1>
        {s.apodo && <span className="text-[15px] font-semibold text-[#3BE28A]">“{s.apodo}”</span>}
        <InsigniaRango rango={s.rango} europeTours={s.europe_tours} />
        <span className="text-[13px] text-gris">{[desde && `Sixter desde ${desde}`, s.poblacion].filter(Boolean).join(" · ")}</span>
      </div>
      <div className="grid grid-cols-3 gap-2 px-5 pt-5">
        {[
          [s.europe_tours, "EUROPE TOUR"],
          [datos.eventos, "EVENTOS"],
          [coches.length, coches.length === 1 ? "COCHE" : "COCHES"],
        ].map(([v, k]) => (
          <span key={k} className="flex flex-col gap-0.5 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-3 text-center">
            <span className="text-xl font-extrabold">{v}</span>
            <span className="text-[10px] tracking-[0.16em] text-gris">{k}</span>
          </span>
        ))}
      </div>
      {coches.length > 0 && (
        <>
          <TituloSeccion texto="Su garaje" />
          <div className="flex flex-col gap-3 px-5 pt-3">
            {coches.map((c) => (
              <div key={c.id} className="overflow-hidden rounded-[5px] border border-white/[0.08] bg-superficie-oscura">
                <div className="relative aspect-[16/9] bg-[#2A2C2F]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {c.foto && <img src={c.foto} alt="" className="h-full w-full object-cover" />}
                  {c.en_venta && <EnVenta />}
                </div>
                <div className="flex items-end justify-between gap-3 px-3.5 py-3">
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[11px] tracking-[0.14em] text-gris uppercase">{c.marca}</span>
                    <span className="truncate text-[17px] font-bold">{c.modelo}</span>
                  </span>
                  <span className="text-[13px] text-[#B4B8BC]">{c.anio ?? ""}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      {datos.europe_tours.length > 0 && (
        <>
          <TituloSeccion texto="Europe Tour" />
          <div className="flex flex-wrap gap-1.5 px-5 pt-2.5">
            {datos.europe_tours.map((a) => (
              <span key={a} className="rounded-[5px] border border-white/[0.08] bg-superficie-oscura px-2.5 py-1.5 text-xs font-semibold">
                ET{String(a).slice(2)}
              </span>
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function PaginaSixter({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/sixters" />
      <Suspense fallback={null}>
        <Ficha params={params} />
      </Suspense>
    </main>
  );
}
