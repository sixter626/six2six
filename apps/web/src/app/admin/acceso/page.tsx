import { Suspense } from "react";
import { FormularioAcceso } from "./formulario";

export const metadata = { title: "Acceso al panel · SIX2SIX" };

async function AvisoError({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (error === "sin-permiso")
    return (
      <p role="alert" className="border border-linea bg-superficie p-4 text-sm">
        Este email no tiene acceso al panel. Si crees que es un error, habla con el administrador.
      </p>
    );
  if (error === "enlace")
    return (
      <p role="alert" className="border border-linea bg-superficie p-4 text-sm">
        El enlace ha caducado o ya se usó. Pide uno nuevo.
      </p>
    );
  return null;
}

export default function Acceso({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="hidden flex-col justify-between bg-negro p-12 text-blanco md:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={180} height={41} />
        <p className="titulo text-5xl">Panel de administración</p>
      </section>
      <section className="flex flex-col justify-center gap-8 p-8 md:p-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/marca/six2six-horizontal-negro.svg" alt="SIX2SIX" width={150} height={34} className="md:hidden" />
        <div className="flex flex-col gap-2">
          <h1 className="titulo text-4xl">Acceso</h1>
          <p className="text-gris-oscuro">Solo para el equipo de SIX2SIX. Sin contraseñas: te enviamos un enlace.</p>
        </div>
        <Suspense fallback={null}>
          <AvisoError searchParams={searchParams} />
        </Suspense>
        <FormularioAcceso />
      </section>
    </main>
  );
}
