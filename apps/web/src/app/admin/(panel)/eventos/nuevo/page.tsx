import Link from "next/link";
import { FormularioEvento } from "../formulario";

export default function NuevoEvento() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/admin/eventos" className="text-[13px] font-semibold text-gris-oscuro hover:underline">
          ← Eventos
        </Link>
        <h1 className="titulo text-2xl">Nuevo evento</h1>
      </div>
      <FormularioEvento evento={{}} />
    </div>
  );
}
