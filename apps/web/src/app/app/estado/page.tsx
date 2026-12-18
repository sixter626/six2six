import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { sesionApp, puedeEntrar, NIVELES } from "@/lib/app";
import { LogoApp } from "@/components/app/barra";
import { CAJA, PANTALLA, TEXTO, TITULO } from "@/components/app/estilos";
import { fechaCorta } from "@/lib/fechas";
import { Activar } from "./activar";

export const metadata = { title: "SIX2SIX · Miembros" };

function Salir() {
  return (
    <form action="/app/salir" method="post">
      <button type="submit" className="flex min-h-11 items-center text-sm text-gris">
        Cerrar sesión
      </button>
    </form>
  );
}

function Cabeza() {
  return (
    <div className="flex items-center justify-between">
      <LogoApp alto={16} />
      <Salir />
    </div>
  );
}

// Pantalla para quien entra sin Membership activa: solicitud en revisión, sin invitación,
// invitado (activar Membership) o Membership caducada.
async function Estado() {
  const { supabase, perfil } = await sesionApp();
  if (puedeEntrar(perfil)) redirect("/app");

  if (perfil.estado === "invitado" || perfil.estado === "caducado" || perfil.estado === "baja") {
    const { data: fiscales } = await supabase
      .from("datos_facturacion")
      .select("id, tipo, nombre_fiscal, nif, direccion, codigo_postal, ciudad, provincia, pais")
      .eq("perfil_id", perfil.id)
      .order("predeterminado", { ascending: false })
      .limit(1);
    const renovar = perfil.estado !== "invitado";
    return (
      <div className="flex flex-col gap-6">
        <Cabeza />
        <div className="flex flex-col gap-3">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-verde">{renovar ? "MEMBERSHIP CADUCADA" : "SOLICITUD APROBADA"}</span>
          <h1 className={TITULO}>
            {renovar ? "Hola" : "Bienvenido"},
            <br />
            {perfil.nombre}
          </h1>
          <p className={TEXTO}>
            {renovar
              ? "Renueva tu Membership Anual para volver a eventos, carnet y ventajas."
              : `Activa tu Membership Anual como ${NIVELES[perfil.nivel]} para acceder a eventos, carnet y ventajas.`}
          </p>
        </div>
        <Activar nombre={[perfil.nombre, perfil.apellidos].filter(Boolean).join(" ")} fiscal={fiscales?.[0] ?? null} />
      </div>
    );
  }

  if (perfil.estado === "en_revision") {
    const { data: sol } = perfil.solicitud_id
      ? await supabase.from("solicitudes_admision").select("created_at").eq("id", perfil.solicitud_id).maybeSingle()
      : { data: null };
    const pasos: [string, string, "hecho" | "actual" | "pendiente"][] = [
      ["Solicitud enviada", sol ? fechaCorta(sol.created_at) : "Recibida", "hecho"],
      ["Revisión del equipo", "En curso · normalmente 2–5 días", "actual"],
      ["Invitación a la app", "Te avisaremos", "pendiente"],
      ["Membership Anual activa", "Se activa con el primer pago", "pendiente"],
    ];
    return (
      <div className="flex flex-col gap-7">
        <Cabeza />
        <div className="flex flex-col gap-3">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-gris uppercase">Hola, {perfil.nombre}</span>
          <h1 className={TITULO}>
            Tu solicitud
            <br />
            está en revisión
          </h1>
          <p className={TEXTO}>Hemos recibido tu candidatura. El equipo la estudia de forma personal y te avisaremos por email.</p>
        </div>
        <ol className="m-0 flex list-none flex-col p-0">
          {pasos.map(([t, d, e], i) => (
            <li key={t} className="flex items-stretch gap-4">
              <span className="flex w-6 shrink-0 flex-col items-center">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-negro ${e === "pendiente" ? "border-white/25" : "border-verde"} ${e === "hecho" ? "bg-verde" : ""}`}
                >
                  {e === "hecho" && <Check size={14} strokeWidth={3} />}
                </span>
                {i < pasos.length - 1 && <span className={`min-h-7 w-0.5 flex-1 ${e === "hecho" ? "bg-verde" : "bg-white/15"}`} />}
              </span>
              <span className="flex flex-col gap-0.5 pb-[22px]">
                <span className={`text-base font-semibold ${e === "pendiente" ? "text-[#8A9096]" : ""}`}>{t}</span>
                <span className="text-[13px] text-[#8A9096]">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className={`${CAJA} flex flex-col gap-1.5 p-[18px]`}>
          <span className="text-sm font-semibold">Mientras tanto</span>
          <span className="text-[13px] leading-normal text-[#B4B8BC]">Puedes añadir tu coche para que el equipo conozca tu garaje.</span>
          <Link href="/app/estado/coche" className="flex min-h-11 items-center self-start text-sm font-semibold text-verde">
            Añadir mi coche
          </Link>
        </div>
      </div>
    );
  }

  // Sin invitación ni solicitud con este email
  return (
    <div className="flex flex-col gap-6">
      <Cabeza />
      <div className="flex flex-col gap-3">
        <span className="text-[11px] font-semibold tracking-[0.2em] text-gris">APP DE MIEMBROS</span>
        <h1 className={TITULO}>
          No encontramos
          <br />
          tu invitación
        </h1>
        <p className={TEXTO}>
          Has entrado con <strong className="font-semibold text-blanco">{perfil.email}</strong>. La app es solo para Miembros: si recibiste una invitación, entra con
          ese mismo email.
        </p>
      </div>
      <div className={`${CAJA} flex flex-col gap-1.5 p-[18px]`}>
        <span className="text-sm font-semibold">¿Aún no eres miembro?</span>
        <span className="text-[13px] leading-normal text-[#B4B8BC]">Solicita tu admisión. El equipo la revisa de forma personal.</span>
        <a href="/admision" className="flex min-h-11 items-center self-start text-sm font-semibold text-verde">
          Solicitar admisión
        </a>
      </div>
      <a href="/contacto" className="text-sm font-semibold text-blanco underline underline-offset-4">
        ¿Usaste otro email? Escríbenos
      </a>
    </div>
  );
}

export default function PaginaEstado() {
  return (
    <main className={`${PANTALLA} px-6 pt-[max(env(safe-area-inset-top),20px)] pb-12`}>
      <Suspense fallback={<p className="pt-10 text-gris">Cargando…</p>}>
        <Estado />
      </Suspense>
    </main>
  );
}
