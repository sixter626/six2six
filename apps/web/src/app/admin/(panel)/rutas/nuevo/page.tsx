import Link from "next/link";
import { FormularioRuta } from "../formulario";

export default function NuevaRuta() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/admin/rutas" className="text-[13px] font-semibold text-gris-oscuro hover:underline">← Rutas</Link>
        <h1 className="titulo text-2xl">Nueva ruta</h1>
      </div>
      <FormularioRuta r={{}} />
    </div>
  );
}
