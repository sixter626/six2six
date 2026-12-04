import Link from "next/link";
import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { isoALocal } from "@/lib/fechas";
import { FormularioEvento } from "../formulario";
import { borrarEvento } from "../acciones";

export default async function EditarEvento({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ creado?: string }>;
}) {
  const [{ id }, { creado }] = await Promise.all([params, searchParams]);
  const supabase = await crearClienteServidor();
  const { data: e } = await supabase.from("eventos").select("*").eq("id", id).maybeSingle();
  if (!e) notFound();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link href="/admin/eventos" className="text-[13px] font-semibold text-gris-oscuro hover:underline">
            ← Eventos
          </Link>
          <h1 className="titulo text-2xl">{e.titulo}</h1>
        </div>
        <form action={borrarEvento}>
          <input type="hidden" name="id" value={e.id} />
          <button type="submit" className="rounded-full border border-linea px-5 py-2 text-[13px] font-semibold text-gris-oscuro hover:border-red-700 hover:text-red-700">
            Borrar evento
          </button>
        </form>
      </div>
      {creado && (
        <p role="status" className="border border-linea bg-superficie p-4 font-semibold">
          Evento creado. Sigue completándolo y guarda cuando quieras.
        </p>
      )}
      <FormularioEvento
        evento={{
          ...e,
          fecha_inicio: isoALocal(e.fecha_inicio),
          fecha_fin: isoALocal(e.fecha_fin),
          inscripcion_abre: isoALocal(e.inscripcion_abre),
          inscripcion_cierra: isoALocal(e.inscripcion_cierra),
        }}
      />
    </div>
  );
}
