import Link from "next/link";
import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { CATEGORIAS } from "@/lib/contenido";
import { isoALocal } from "@/lib/fechas";
import { FormularioPost } from "../formulario";
import { borrarPost } from "../acciones";
import { eventosParaSelector } from "../datos";

export default async function EditarPost({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ creado?: string }>;
}) {
  const [{ id }, { creado }] = await Promise.all([params, searchParams]);
  const supabase = await crearClienteServidor();
  const [{ data: p }, eventos] = await Promise.all([
    supabase.from("posts").select("*").eq("id", id).maybeSingle(),
    eventosParaSelector(),
  ]);
  if (!p) notFound();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link href="/admin/news" className="text-[13px] font-semibold text-gris-oscuro hover:underline">← News</Link>
          <h1 className="titulo text-2xl">{p.titulo}</h1>
          {p.publicado_en && (
            <Link href={`/news/${p.slug}`} target="_blank" className="text-[13px] font-semibold text-verde-texto underline">
              Ver en la web
            </Link>
          )}
        </div>
        <form action={borrarPost}>
          <input type="hidden" name="id" value={p.id} />
          <button type="submit" className="rounded-full border border-linea px-5 py-2 text-[13px] font-semibold text-gris-oscuro hover:border-red-700 hover:text-red-700">
            Borrar artículo
          </button>
        </form>
      </div>
      {creado && (
        <p role="status" className="border border-linea bg-superficie p-4 font-semibold">Artículo creado. Márcalo como publicado cuando esté listo.</p>
      )}
      <FormularioPost
        post={{ ...p, publicado_en: isoALocal(p.publicado_en) }}
        categorias={Object.entries(CATEGORIAS)}
        eventos={eventos}
      />
    </div>
  );
}
