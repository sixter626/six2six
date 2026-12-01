import { Suspense } from "react";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { TarjetaEvento } from "@/components/web/tarjeta-evento";
import { eventosWeb, type Evento } from "@/lib/eventos";
import { FiltroEventos } from "./filtro";

export const metadata = { title: "Eventos · SIX2SIX" };

function Rejilla({ lista, pasado = false }: { lista: Evento[]; pasado?: boolean }) {
  if (lista.length === 0) return <p className="text-gris-oscuro">No hay eventos en esta categoría todavía.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
      {lista.map((e) => (
        <TarjetaEvento key={e.id} e={e} pasado={pasado} />
      ))}
    </div>
  );
}

async function Listado({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const [{ tipo }, { proximos, pasados }] = await Promise.all([searchParams, eventosWeb()]);
  const panel = (t: string) => {
    const f = (l: Evento[]) => (t === "todos" ? l : l.filter((e) => e.tipo === t));
    return (
      <div className="flex flex-col gap-16">
        <section className="flex flex-col gap-6">
          <h2 className="titulo text-2xl md:text-3xl">Próximos</h2>
          <Rejilla lista={f(proximos)} />
        </section>
        {f(pasados).length > 0 && (
          <section className="flex flex-col gap-6 border-t border-linea pt-12">
            <h2 className="titulo text-2xl text-gris-oscuro md:text-3xl">Eventos pasados</h2>
            <Rejilla lista={f(pasados)} pasado />
          </section>
        )}
      </div>
    );
  };
  return <FiltroEventos inicial={tipo ?? "todos"} paneles={{ todos: panel("todos"), ruta: panel("ruta"), tour: panel("tour") }} />;
}

export default function Eventos({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  return (
    <>
      <div className="bg-negro text-blanco">
        <Cabecera solida />
        <div className="px-5 pb-14 pt-10 md:px-12 md:pb-20 md:pt-16">
          <h1 className="titulo text-5xl md:text-[88px]">Eventos</h1>
          <p className="mt-4 max-w-xl text-lg text-gris">Rutas, tours y encuentros de la temporada. Las plazas son limitadas.</p>
        </div>
      </div>
      <main className="mx-auto max-w-[1440px] px-5 py-14 md:px-12">
        <Suspense fallback={<p className="text-gris-oscuro">Cargando eventos…</p>}>
          <Listado searchParams={searchParams} />
        </Suspense>
      </main>
      <Pie />
    </>
  );
}
