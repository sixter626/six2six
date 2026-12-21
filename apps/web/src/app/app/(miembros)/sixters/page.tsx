import { Suspense } from "react";
import Link from "next/link";
import { exigirMiembro } from "@/lib/app";
import { directorio, iniciales, nombreCorto } from "@/lib/club";
import { BarraApp } from "@/components/app/barra";
import { Avatar, CabeceraClub, Filtros, InsigniaRango, TituloSeccion } from "@/components/app/club";
import { PANTALLA } from "@/components/app/estilos";
import { nombreCompleto } from "@/lib/app";

export const metadata = { title: "Sixters · SIX2SIX" };

const haceDias = (n: number) => Date.now() - n * 86400000;

const FILTROS = [
  { valor: "", texto: "Nuevos" },
  { valor: "legend", texto: "Legend" },
  { valor: "master", texto: "Master" },
  { valor: "rookie", texto: "Rookie" },
];

async function Lista({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "" } = await searchParams;
  const { supabase } = await exigirMiembro();
  const todos = await directorio(supabase);
  const hace30 = haceDias(30);
  const nuevos = todos.filter((s) => new Date(s.desde).getTime() >= hace30).slice(0, 12);
  const lista = f ? todos.filter((s) => s.rango === f) : todos;

  return (
    <>
      <CabeceraClub eyebrow={`${todos.length} ${todos.length === 1 ? "miembro" : "miembros"}`} titulo="Sixters" />
      <Filtros base="/app/sixters" actual={f} opciones={FILTROS} />
      {!f && nuevos.length > 0 && (
        <>
          <TituloSeccion texto="Se han unido este mes" />
          <div className="flex gap-3 overflow-x-auto px-5 pt-3 pb-1 [scrollbar-width:none]">
            {nuevos.map((s) => (
              <Link key={s.id} href={`/app/sixters/${s.id}`} className="flex w-[76px] shrink-0 flex-col items-center gap-1.5 text-center">
                <Avatar url={s.avatar_url} iniciales={iniciales(s)} tam={60} borde />
                <span className="w-full truncate text-xs font-semibold">{nombreCorto(s)}</span>
                {s.rango ? <InsigniaRango rango={s.rango} /> : <span className="text-[10px] text-[#6B7075]">Nuevo</span>}
              </Link>
            ))}
          </div>
        </>
      )}
      <TituloSeccion texto={f ? FILTROS.find((x) => x.valor === f)?.texto ?? "Sixters" : "Todos"} />
      <ul className="flex flex-col px-5 pt-1">
        {lista.map((s) => (
          <li key={s.id}>
            <Link href={`/app/sixters/${s.id}`} className="flex items-center gap-3.5 border-b border-white/[0.08] py-3">
              <Avatar url={s.avatar_url} iniciales={iniciales(s)} tam={48} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[15px] font-semibold">{nombreCompleto(s)}</span>
                <span className="truncate text-xs text-gris">{s.apodo ? `“${s.apodo}”` : ""}{s.apodo && s.coche ? " · " : ""}{s.coche ?? ""}</span>
              </span>
              {s.rango ? <InsigniaRango rango={s.rango} europeTours={s.europe_tours} /> : <span className="text-[11px] text-[#6B7075]">Sin ET</span>}
            </Link>
          </li>
        ))}
        {lista.length === 0 && <li className="py-4 text-[13px] text-gris">Todavía no hay Sixters con este rango.</li>}
      </ul>
      <div className="mx-5 mt-5 flex flex-col gap-2 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-3.5">
        <span className="text-[13px] font-semibold">Rangos Europe Tour</span>
        <span className="flex flex-wrap items-center gap-2 text-xs text-gris">
          <InsigniaRango rango="rookie" /> 1.º ET <InsigniaRango rango="master" /> 2 a 5 <InsigniaRango rango="legend" /> 6 o más
        </span>
      </div>
    </>
  );
}

export default function Sixters({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/club" />
      <Suspense fallback={null}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
