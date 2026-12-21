import { Suspense } from "react";
import Link from "next/link";
import { exigirMiembro } from "@/lib/app";
import { DIFICULTAD, TIPOS_RUTA, TRAFICO, type Ruta } from "@/lib/club";
import { BarraApp } from "@/components/app/barra";
import { CabeceraClub, Filtros, Puntos } from "@/components/app/club";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Rutas · SIX2SIX" };

const FILTROS = [
  { valor: "", texto: "Todas" },
  { valor: "montana", texto: "Montaña" },
  { valor: "costa", texto: "Costa" },
  { valor: "puertos", texto: "Puertos" },
  { valor: "trafico", texto: "Tráfico bajo" },
];

function Dato({ k, v, n }: { k: string; v: string; n?: number | null }) {
  return (
    <span className="flex flex-1 flex-col gap-1.5">
      <span className="text-[10px] tracking-[0.18em] text-gris">{k}</span>
      {n !== undefined ? <Puntos n={n} /> : <span className="h-2" />}
      <span className="text-xs text-[#B4B8BC]">{v}</span>
    </span>
  );
}

async function Lista({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "" } = await searchParams;
  const { supabase } = await exigirMiembro();
  const { data } = await supabase.from("rutas").select("*").order("orden").order("nombre");
  const todas = (data ?? []) as Ruta[];
  const lista = f === "trafico" ? todas.filter((r) => (r.trafico ?? 5) <= 2) : f ? todas.filter((r) => r.tipo === f) : todas;

  return (
    <>
      <CabeceraClub eyebrow={`${todas.length} ${todas.length === 1 ? "ruta" : "rutas"}`} titulo="Rutas" />
      <Filtros base="/app/rutas" actual={f} opciones={FILTROS} />
      <div className="flex flex-col gap-3 px-5 pt-5">
        {lista.map((r) => (
          <Link key={r.id} href={`/app/rutas/${r.slug}`} className="overflow-hidden rounded-[5px] border border-white/[0.08] bg-superficie-oscura">
            <span className="block aspect-[2/1] bg-[#2A2C2F]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {r.foto_url && <img src={r.foto_url} alt="" className="h-full w-full object-cover" />}
            </span>
            <span className="flex items-end justify-between gap-3 px-3.5 pt-3 pb-1">
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-base font-bold">{r.nombre}</span>
                {r.zona && <span className="truncate text-xs text-gris">{r.zona}</span>}
              </span>
              <span className="shrink-0 text-[13px] whitespace-nowrap text-[#B4B8BC]">{[r.km && `${r.km} km`, r.duracion].filter(Boolean).join(" · ")}</span>
            </span>
            <span className="mx-3.5 mt-2 mb-3.5 flex gap-3 border-t border-white/[0.08] pt-3">
              <Dato k="DIFICULTAD" v={DIFICULTAD[r.dificultad ?? 0] || "—"} n={r.dificultad} />
              <Dato k="TRÁFICO" v={TRAFICO[r.trafico ?? 0] || "—"} n={r.trafico} />
              <Dato k="TIPO" v={r.tipo ? TIPOS_RUTA[r.tipo] : "—"} />
            </span>
          </Link>
        ))}
        {lista.length === 0 && <p className="text-[13px] text-gris">Todavía no hay rutas publicadas.</p>}
      </div>
    </>
  );
}

export default function Rutas({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/club" />
      <Suspense fallback={null}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
