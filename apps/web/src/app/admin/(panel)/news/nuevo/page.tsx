import Link from "next/link";
import { CATEGORIAS } from "@/lib/contenido";
import { FormularioPost } from "../formulario";
import { eventosParaSelector } from "../datos";

export default async function NuevoPost() {
  const eventos = await eventosParaSelector();
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/admin/news" className="text-[13px] font-semibold text-gris-oscuro hover:underline">← News</Link>
        <h1 className="titulo text-2xl">Nuevo artículo</h1>
      </div>
      <FormularioPost post={{}} categorias={Object.entries(CATEGORIAS)} eventos={eventos} />
    </div>
  );
}
