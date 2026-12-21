import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  esLifetime,
  euros,
  exigirMiembro,
  membershipActual,
  NIVELES,
  nombreCompleto,
  numeroMiembro,
} from "@/lib/app";
import { fechaCorta } from "@/lib/fechas";
import { PANTALLA, SECCION } from "@/components/app/estilos";
import { Interruptor } from "./interruptor";
import { GestionarMembership } from "./gestionar";

export const metadata = { title: "Perfil · SIX2SIX" };

const FILA =
  "flex min-h-14 items-center justify-between gap-3 px-4 text-[15px]";
const GRUPO =
  "overflow-hidden rounded-[10px] border border-white/[0.08] bg-superficie-oscura [&>*+*]:border-t [&>*+*]:border-white/[0.08]";

function Fila({
  href,
  texto,
  valor,
  externo = false,
}: {
  href: string;
  texto: string;
  valor?: string | number;
  externo?: boolean;
}) {
  const dentro = (
    <>
      <span>{texto}</span>
      <span className="flex items-center gap-1.5 text-sm text-gris">
        {valor}
        <ChevronRight size={18} />
      </span>
    </>
  );
  return externo ? (
    <a href={href} className={FILA}>
      {dentro}
    </a>
  ) : (
    <Link href={href} className={FILA}>
      {dentro}
    </Link>
  );
}

// Parte del año de Membership ya transcurrida (para la barra)
function progresoDe(m: { periodo_inicio: string; periodo_fin: string }) {
  const ini = new Date(m.periodo_inicio).getTime();
  const fin = new Date(m.periodo_fin).getTime();
  return Math.min(100, Math.max(2, ((Date.now() - ini) / (fin - ini)) * 100));
}

async function Perfil() {
  const { supabase, perfil } = await exigirMiembro();
  const [
    membership,
    { data: saldo },
    { count: fiscales },
    { count: facturas },
    { count: eventos },
    { count: copilotos },
  ] = await Promise.all([
    membershipActual(supabase, perfil.id),
    supabase.rpc("mi_saldo"),
    supabase
      .from("datos_facturacion")
      .select("id", { count: "exact", head: true })
      .eq("perfil_id", perfil.id),
    supabase
      .from("facturas")
      .select("id", { count: "exact", head: true })
      .eq("perfil_id", perfil.id),
    supabase
      .from("inscripciones")
      .select("id", { count: "exact", head: true })
      .eq("perfil_id", perfil.id)
      .neq("estado", "cancelada"),
    supabase.from("copilotos").select("id", { count: "exact", head: true }).eq("perfil_id", perfil.id),
  ]);
  const iniciales = (perfil.nombre[0] ?? "") + (perfil.apellidos?.[0] ?? "");
  const progreso = membership ? progresoDe(membership) : 0;

  const equipo = perfil.rol === "admin" || perfil.rol === "editor";
  const lifetime = esLifetime(membership);

  return (
    <>
      <div className="flex items-center gap-4 px-5 pt-[max(env(safe-area-inset-top),16px)]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#34373B] text-[22px] font-extrabold uppercase">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {perfil.avatar_url ? (
            <img
              src={perfil.avatar_url}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            iniciales
          )}
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="titulo text-2xl leading-none">
            {nombreCompleto(perfil)}
          </span>
          <span className="text-[13px] text-gris">
            {perfil.apodo ? `${perfil.apodo} · ` : ""}
            {NIVELES[perfil.nivel]} · Nº {numeroMiembro(perfil.numero_miembro)}
          </span>
        </span>
      </div>

      <section className="px-5 pt-6">
        <div
          className={`flex flex-col gap-3 rounded-[10px] border bg-superficie-oscura p-[18px] ${membership ? "border-verde/50" : "border-white/[0.08]"}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold">Membership Anual</span>
            <span
              className={`rounded-full px-2 py-1 text-[11px] font-bold tracking-[0.1em] ${membership ? "bg-verde text-blanco" : "border border-white/30 text-[#B4B8BC]"}`}
            >
              {lifetime
                ? "LIFETIME"
                : membership
                  ? "ACTIVA"
                  : equipo
                    ? "EQUIPO"
                    : "SIN PAGO"}
            </span>
          </div>
          <span className="text-[13px] text-[#B4B8BC]">
            {lifetime
              ? "Membership vitalicia: no caduca ni se renueva."
              : membership
                ? membership.renovacion_auto
                  ? `Se renueva el ${fechaCorta(membership.periodo_fin)} · Renovación automática`
                  : `Activa hasta el ${fechaCorta(membership.periodo_fin)} · Renovación cancelada`
                : equipo
                  ? "Entras como parte del equipo de SIX2SIX."
                  : "No hay ningún pago registrado."}
          </span>
          {membership && !lifetime && (
            <div className="h-1 rounded-full bg-white/10">
              <div
                className="h-1 rounded-full bg-verde"
                style={{ width: `${progreso}%` }}
              />
            </div>
          )}
          {membership && !lifetime && <GestionarMembership />}
        </div>
      </section>

      <section className="flex flex-col gap-2 px-5 pt-7">
        <h2 className={SECCION}>Mis datos</h2>
        <div className={GRUPO}>
          <div className={FILA}>
            <span>Saldo para eventos</span>
            <span className="font-semibold">{euros(Number(saldo ?? 0))}</span>
          </div>
          <Fila href="/app/perfil/datos" texto="Datos personales" />
          <Fila
            href="/app/perfil/facturacion"
            texto="Perfiles de facturación"
            valor={fiscales ?? 0}
          />
          <Fila
            href="/app/perfil/facturas"
            texto="Facturas"
            valor={facturas ?? 0}
          />
          <Fila href="/app/perfil/copilotos" texto="Copilotos" valor={copilotos ?? 0} />
          <Fila
            href="/app/eventos?tipo=mis"
            texto="Mis eventos"
            valor={eventos ?? 0}
          />
        </div>
      </section>

      <section className="flex flex-col gap-2 px-5 pt-7">
        <h2 className={SECCION}>Notificaciones</h2>
        <div className={GRUPO}>
          {(
            [
              ["notif_push", "Avisos en el móvil", perfil.notif_push],
              ["notif_whatsapp", "WhatsApp", perfil.notif_whatsapp],
              [
                "acepta_marketing",
                "Newsletter por email",
                perfil.acepta_marketing,
              ],
            ] as const
          ).map(([campo, texto, valor]) => (
            <div key={campo} className={FILA}>
              <span>{texto}</span>
              <Interruptor campo={campo} valor={valor} etiqueta={texto} />
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2 px-5 pt-7">
        <h2 className={SECCION}>SIX2SIX</h2>
        <div className={GRUPO}>
          <Fila href="/contacto" texto="Contactar con el equipo" externo />
          <Fila href="/legal" texto="Privacidad y legal" externo />
          {equipo && (
            <Fila href="/admin" texto="Panel de administración" externo />
          )}
        </div>
      </section>

      <form action="/app/salir" method="post" className="px-5 pt-7 pb-4">
        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center rounded-full border border-white/25 text-[15px] font-semibold"
        >
          Cerrar sesión
        </button>
        <p className="pt-3 text-center text-xs text-[#6B7075]">
          {perfil.email}
        </p>
      </form>
    </>
  );
}

export default function PaginaPerfil() {
  return (
    <main className={PANTALLA}>
      <Suspense fallback={null}>
        <Perfil />
      </Suspense>
    </main>
  );
}
