import { Suspense } from "react";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { LogoApp } from "@/components/app/barra";
import { PANTALLA } from "@/components/app/estilos";
import { FormularioAccesoApp } from "./formulario";

export const metadata = { title: "Acceso · SIX2SIX" };

// Si ya hay sesión, directo a la app.
async function YaDentro() {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/app");
  return null;
}

async function Aviso({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  if (error !== "enlace") return null;
  return (
    <p
      role="alert"
      className="rounded-[10px] border border-white/10 bg-superficie-oscura p-4 text-[13px] text-[#B4B8BC]"
    >
      El enlace ha caducado o ya se usó. Pide uno nuevo.
    </p>
  );
}

const PORTADA = (
  <div className="relative flex h-[470px] max-h-[56dvh] min-h-[360px] flex-col justify-between overflow-hidden bg-[#1F2124] px-6 pt-[max(env(safe-area-inset-top),48px)] pb-7">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src="/megamenu/comunidad.jpg"
      alt=""
      className="absolute inset-0 h-full w-full object-cover"
    />
    <div className="absolute inset-x-0 bottom-0 h-[75%] bg-gradient-to-b from-negro/0 to-negro" />
    <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-negro/60 to-negro/0" />
    <span className="relative">
      <LogoApp alto={18} />
    </span>
    <div className="relative flex flex-col gap-3">
      <span className="text-[11px] font-semibold tracking-[0.2em] text-gris">
        APP DE MIEMBROS
      </span>
      <h1 className="titulo text-[40px] leading-none">
        Bienvenido,
        <br />
        Sixter
      </h1>
    </div>
  </div>
);

export default function Acceso({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className={`${PANTALLA} flex min-h-dvh flex-col pb-10`}>
      <Suspense fallback={null}>
        <YaDentro />
      </Suspense>
      <FormularioAccesoApp
        portada={PORTADA}
        aviso={
          <Suspense fallback={null}>
            <Aviso searchParams={searchParams} />
          </Suspense>
        }
      />
    </main>
  );
}
