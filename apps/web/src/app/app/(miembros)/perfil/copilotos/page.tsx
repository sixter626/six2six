import { Suspense } from "react";
import { exigirMiembro } from "@/lib/app";
import { BarraApp } from "@/components/app/barra";
import { PANTALLA, TEXTO } from "@/components/app/estilos";
import { Copilotos, type Copiloto } from "./formulario";

export const metadata = { title: "Copilotos · SIX2SIX" };

async function Lista() {
  const { supabase, perfil } = await exigirMiembro();
  const { data } = await supabase.from("copilotos").select("id, nombre, apellidos, email, telefono").eq("perfil_id", perfil.id).order("created_at");
  return <Copilotos lista={(data ?? []) as Copiloto[]} />;
}

export default function PaginaCopilotos() {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/perfil" titulo="Copilotos" />
      <div className="flex flex-col gap-5 px-5 pt-3">
        <p className={`${TEXTO} m-0 text-sm`}>Guarda a quien suele ir contigo. Al inscribirte en un evento, lo asignas en un toque.</p>
        <Suspense fallback={null}>
          <Lista />
        </Suspense>
      </div>
    </main>
  );
}
