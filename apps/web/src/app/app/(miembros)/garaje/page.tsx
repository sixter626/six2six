import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { exigirMiembro, urlsGaraje } from "@/lib/app";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Mi garaje · SIX2SIX" };

type Coche = {
  id: string;
  marca: string;
  modelo: string;
  anio: number | null;
  color: string | null;
  principal: boolean;
  en_venta: boolean;
  coche_fotos: { storage_path: string; orden: number }[];
};

async function Garaje() {
  const { supabase, perfil } = await exigirMiembro();
  const { data } = await supabase
    .from("coches")
    .select("id, marca, modelo, anio, color, principal, en_venta, coche_fotos(storage_path, orden)")
    .eq("perfil_id", perfil.id)
    .order("principal", { ascending: false })
    .order("created_at", { ascending: true });
  const coches = (data ?? []) as Coche[];
  const portadas = coches.map((c) => [...c.coche_fotos].sort((a, b) => a.orden - b.orden)[0]?.storage_path).filter(Boolean) as string[];
  const urls = await urlsGaraje(supabase, portadas);

  return (
    <>
      <div className="flex items-end justify-between px-5 pt-[max(env(safe-area-inset-top),16px)]">
        <span className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-gris">
            {coches.length} {coches.length === 1 ? "COCHE" : "COCHES"}
          </span>
          <h1 className="titulo text-[30px] leading-none">Mi garaje</h1>
        </span>
        <Link href="/app/garaje/nuevo" aria-label="Añadir coche" className="flex h-12 w-12 items-center justify-center rounded-full bg-blanco text-negro">
          <Plus size={22} strokeWidth={2.2} />
        </Link>
      </div>
      <div className="flex flex-col gap-4 px-5 pt-5">
        {coches.map((c) => {
          const portada = [...c.coche_fotos].sort((a, b) => a.orden - b.orden)[0];
          const url = portada && urls[portada.storage_path];
          return (
            <Link key={c.id} href={`/app/garaje/${c.id}`} className="flex flex-col overflow-hidden rounded-[10px] border border-white/[0.08] bg-superficie-oscura">
              <span className="relative aspect-[16/10] bg-[#2A2C2F]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {url && <img src={url} alt="" className="h-full w-full object-cover" />}
                <span className="absolute top-3 left-3 flex gap-1.5">
                  {c.principal && <span className="rounded-full bg-blanco px-2 py-1 text-[10px] font-bold tracking-[0.1em] text-negro">PRINCIPAL</span>}
                  {c.en_venta && <span className="rounded-full bg-verde px-2 py-1 text-[10px] font-bold tracking-[0.1em]">EN VENTA</span>}
                </span>
                <span className="absolute right-3 bottom-3 rounded-full bg-negro/60 px-2 py-1 text-[11px] font-semibold">
                  {c.coche_fotos.length ? `${c.coche_fotos.length} ${c.coche_fotos.length === 1 ? "foto" : "fotos"}` : "Sin fotos"}
                </span>
              </span>
              <span className="flex items-end justify-between gap-3 px-4 pt-3.5 pb-4">
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[11px] font-semibold tracking-[0.14em] text-gris uppercase">{c.marca}</span>
                  <span className="titulo truncate text-[22px] leading-none">{c.modelo}</span>
                </span>
                <span className="shrink-0 text-sm whitespace-nowrap text-[#B4B8BC]">{[c.anio, c.color].filter(Boolean).join(" · ")}</span>
              </span>
            </Link>
          );
        })}
        {coches.length === 0 && (
          <Link
            href="/app/garaje/nuevo"
            className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-dashed border-white/30 bg-superficie-oscura"
          >
            <Plus size={26} />
            <span className="font-semibold">Añade tu primer coche</span>
          </Link>
        )}
        <span className="px-3 pt-1 text-center text-xs leading-normal text-[#8A9096]">
          Tu garaje lo ven el equipo y los demás Sixters. La matrícula nunca se muestra.
        </span>
      </div>
    </>
  );
}

export default function PaginaGaraje() {
  return (
    <main className={PANTALLA}>
      <Suspense fallback={null}>
        <Garaje />
      </Suspense>
    </main>
  );
}
