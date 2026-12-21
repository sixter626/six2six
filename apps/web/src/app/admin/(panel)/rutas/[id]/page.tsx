import Link from "next/link";
import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { FormularioRuta } from "../formulario";
import { borrarRuta } from "../acciones";

export default async function EditarRuta({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await crearClienteServidor();
  const { data: r } = await supabase.from("rutas").select("*").eq("id", id).maybeSingle();
  if (!r) notFound();
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link href="/admin/rutas" className="text-[13px] font-semibold text-gris-oscuro hover:underline">← Rutas</Link>
          <h1 className="titulo text-2xl">{r.nombre}</h1>
        </div>
        <form action={borrarRuta}>
          <input type="hidden" name="id" value={r.id} />
          <button className="rounded-full border border-linea px-5 py-2 text-[13px] font-semibold text-gris-oscuro hover:border-red-700 hover:text-red-700">Borrar ruta</button>
        </form>
      </div>
      <FormularioRuta r={r} />
    </div>
  );
}
