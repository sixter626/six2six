import { Suspense } from "react";
import { exigirMiembro } from "@/lib/app";
import { BarraApp } from "@/components/app/barra";
import { PANTALLA } from "@/components/app/estilos";
import { FormularioCoche } from "@/components/app/formulario-coche";

export const metadata = { title: "Añadir coche · SIX2SIX" };

async function Formulario() {
  const { supabase, perfil } = await exigirMiembro();
  const { count } = await supabase.from("coches").select("id", { count: "exact", head: true }).eq("perfil_id", perfil.id);
  return <FormularioCoche perfilId={perfil.id} volver="/app/garaje" primero={!count} />;
}

export default function NuevoCoche() {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/garaje" titulo="Añadir coche" />
      <div className="px-5 pt-4">
        <Suspense fallback={null}>
          <Formulario />
        </Suspense>
      </div>
    </main>
  );
}
