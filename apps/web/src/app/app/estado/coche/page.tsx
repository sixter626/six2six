import { Suspense } from "react";
import { sesionApp } from "@/lib/app";
import { BarraApp } from "@/components/app/barra";
import { PANTALLA } from "@/components/app/estilos";
import { FormularioCoche } from "@/components/app/formulario-coche";

export const metadata = { title: "Añadir coche · SIX2SIX" };

// Añadir coche antes de ser Miembro (mientras la solicitud está en revisión).
async function Formulario() {
  const { supabase, perfil } = await sesionApp();
  const { count } = await supabase.from("coches").select("id", { count: "exact", head: true }).eq("perfil_id", perfil.id);
  return <FormularioCoche perfilId={perfil.id} volver="/app/estado" primero={!count} />;
}

export default function NuevoCochePrevio() {
  return (
    <main className={`${PANTALLA} pb-12`}>
      <BarraApp atras="/app/estado" titulo="Añadir coche" />
      <div className="px-5 pt-4">
        <Suspense fallback={null}>
          <Formulario />
        </Suspense>
      </div>
    </main>
  );
}
