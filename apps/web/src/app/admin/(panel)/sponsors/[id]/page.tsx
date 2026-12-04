import Link from "next/link";
import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { FormularioSponsor } from "../formulario";
import { borrarSponsor } from "../acciones";

export default async function EditarSponsor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await crearClienteServidor();
  const { data: s } = await supabase.from("patrocinadores").select("*").eq("id", id).maybeSingle();
  if (!s) notFound();
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link href="/admin/sponsors" className="text-[13px] font-semibold text-gris-oscuro hover:underline">← Sponsors</Link>
          <h1 className="titulo text-2xl">{s.nombre}</h1>
        </div>
        <form action={borrarSponsor}>
          <input type="hidden" name="id" value={s.id} />
          <button className="rounded-full border border-linea px-5 py-2 text-[13px] font-semibold text-gris-oscuro hover:border-red-700 hover:text-red-700">Borrar sponsor</button>
        </form>
      </div>
      <FormularioSponsor s={s} />
    </div>
  );
}
