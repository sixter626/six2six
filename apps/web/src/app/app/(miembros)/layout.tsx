import { Suspense } from "react";
import { exigirMiembro } from "@/lib/app";
import { NavInferior, Pestanas } from "@/components/app/nav-inferior";

// Comprueba que es Miembro activo (o del equipo) antes de enseñar nada.
async function Protegido({ children }: { children: React.ReactNode }) {
  await exigirMiembro();
  return <>{children}</>;
}

export default function LayoutMiembros({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="pb-[calc(84px+env(safe-area-inset-bottom))]">
        <Suspense fallback={<p className="px-5 pt-16 text-gris">Cargando…</p>}>
          <Protegido>{children}</Protegido>
        </Suspense>
      </div>
      <Suspense fallback={<Pestanas />}>
        <NavInferior />
      </Suspense>
    </>
  );
}
