import { Suspense } from "react";
import { exigirMiembro } from "@/lib/app";
import { BarraApp } from "@/components/app/barra";
import { PANTALLA } from "@/components/app/estilos";
import { FormularioDatos } from "./formulario";

export const metadata = { title: "Datos personales · SIX2SIX" };

async function Datos() {
  const { perfil } = await exigirMiembro();
  return (
    <FormularioDatos
      nombre={perfil.nombre}
      apellidos={perfil.apellidos ?? ""}
      apodo={perfil.apodo ?? ""}
      telefono={perfil.telefono ?? ""}
      poblacion={perfil.poblacion ?? ""}
      email={perfil.email}
    />
  );
}

export default function PaginaDatos() {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/perfil" titulo="Datos personales" />
      <div className="px-5 pt-4">
        <Suspense fallback={null}>
          <Datos />
        </Suspense>
      </div>
    </main>
  );
}
