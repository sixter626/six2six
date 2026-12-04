import Link from "next/link";
import { FormularioSponsor } from "../formulario";

export default function NuevoSponsor() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/admin/sponsors" className="text-[13px] font-semibold text-gris-oscuro hover:underline">← Sponsors</Link>
        <h1 className="titulo text-2xl">Nuevo sponsor</h1>
      </div>
      <FormularioSponsor s={{}} />
    </div>
  );
}
