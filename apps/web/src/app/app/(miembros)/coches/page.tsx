import { Suspense } from "react";
import Link from "next/link";
import { exigirMiembro } from "@/lib/app";
import { cochesClub, nombreCorto } from "@/lib/club";
import { BarraApp } from "@/components/app/barra";
import { CabeceraClub, EnVenta, Filtros } from "@/components/app/club";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Coches · SIX2SIX" };

async function Lista({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "" } = await searchParams;
  const { supabase } = await exigirMiembro();
  const todos = await cochesClub(supabase, { limite: 200 });
  const marcas = [...new Map(todos.map((c) => [c.marca, (todos.filter((x) => x.marca === c.marca).length)])).entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([m]) => m);
  const lista = f === "venta" ? todos.filter((c) => c.en_venta) : f ? todos.filter((c) => c.marca === f) : todos;

  return (
    <>
      <CabeceraClub eyebrow="Últimos subidos" titulo="Coches" />
      <Filtros
        base="/app/coches"
        actual={f}
        opciones={[{ valor: "", texto: "Todos" }, { valor: "venta", texto: "En venta" }, ...marcas.map((m) => ({ valor: m, texto: m }))]}
      />
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 px-5 pt-5">
        {lista.map((c) => (
          <Link key={c.id} href={`/app/sixters/${c.dueno.id}`} className="flex min-w-0 flex-col gap-2">
            <span className="relative aspect-[4/3] overflow-hidden rounded-[5px] bg-[#2A2C2F]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {c.foto && <img src={c.foto} alt="" className="h-full w-full object-cover" />}
              {c.en_venta && <EnVenta />}
            </span>
            <span className="flex flex-col">
              <span className="truncate text-[10px] tracking-[0.12em] text-gris uppercase">{c.marca}</span>
              <span className="line-clamp-2 text-sm leading-tight font-semibold">{c.modelo}</span>
              <span className="truncate text-[11px] text-[#8A9096]">
                {[c.anio, nombreCorto(c.dueno)].filter(Boolean).join(" · ")}
              </span>
            </span>
          </Link>
        ))}
      </div>
      {lista.length === 0 && <p className="px-5 pt-2 text-[13px] text-gris">{f === "venta" ? "Ahora mismo no hay coches en venta." : "Todavía no hay coches."}</p>}
      <p className="px-5 pt-6 text-xs leading-normal text-[#8A9096]">
        &ldquo;En venta&rdquo; es solo una etiqueta: el contacto se hace fuera de la app. La matrícula nunca se muestra.
      </p>
    </>
  );
}

export default function Coches({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/club" />
      <Suspense fallback={null}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
