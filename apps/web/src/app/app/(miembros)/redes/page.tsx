import { Suspense } from "react";
import { exigirMiembro } from "@/lib/app";
import { redesClub } from "@/lib/club";
import { BarraApp } from "@/components/app/barra";
import { CabeceraClub } from "@/components/app/club";
import { ModuloRedes } from "@/components/app/modulo-redes";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "En redes · SIX2SIX" };

async function Contenido() {
  const { supabase } = await exigirMiembro();
  return <ModuloRedes d={await redesClub(supabase, 12)} completo />;
}

export default function Redes() {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/club" />
      <CabeceraClub eyebrow="6TO6TV · @6to6motor" titulo="En redes" />
      <Suspense fallback={null}>
        <Contenido />
      </Suspense>
    </main>
  );
}
