"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { BOTON_VERDE, CAJA, CAMPO, ROTULO } from "@/components/app/estilos";
import { guardarFiscal } from "./acciones";

type Fiscal = {
  id: string;
  tipo: "persona" | "empresa";
  nombre_fiscal: string;
  nif: string;
  direccion: string;
  codigo_postal: string;
  ciudad: string;
  provincia: string | null;
  pais: string;
} | null;

const hoy = new Date();
const fin = new Date(hoy.getFullYear() + 1, hoy.getMonth(), hoy.getDate() - 1);
const f = (d: Date) => d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
const euros = (n: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

const ERRORES: Record<string, string> = {
  sin_datos_fiscales: "Guarda primero tus datos de facturación.",
  ya_activo: "Tu Membership ya está activa.",
  nivel_sin_pago: "Tu nivel no necesita pago.",
};

// Tras pagar, Stripe avisa a Supabase en unos segundos: mientras, esperamos y recargamos.
export function Procesando() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(t);
  }, [router]);
  return (
    <div role="status" className="flex flex-col gap-3 pt-6">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-verde" />
      <h1 className="titulo text-[30px] leading-none">Confirmando tu pago</h1>
      <p className="text-[15px] leading-[1.55] font-light text-[#B4B8BC]">En unos segundos se activa tu Membership y entras en la app.</p>
    </div>
  );
}

export function Activar({ nombre, fiscal, cuota, matricula }: { nombre: string; fiscal: Fiscal; cuota: number; matricula: number | null }) {
  const [tipo, setTipo] = useState<"persona" | "empresa">(fiscal?.tipo ?? "persona");
  const [aviso, setAviso] = useState<{ error?: string }>({});
  const [pendiente, empezar] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const datos = new FormData(e.currentTarget);
        empezar(async () => {
          setAviso({});
          const r = await guardarFiscal(datos);
          if (r.error) return setAviso({ error: r.error });
          const { data, error } = await crearClienteNavegador().functions.invoke("membership-pago", {
            body: { origen: window.location.origin },
          });
          if (error || !data?.url) {
            const codigo = (await error?.context?.json?.().catch(() => null))?.error;
            return setAviso({ error: ERRORES[codigo] ?? "No hemos podido abrir el pago. Inténtalo de nuevo en unos minutos." });
          }
          window.location.href = data.url;
        });
      }}
      className="flex flex-col gap-6"
    >
      <div className={`${CAJA} flex flex-col gap-3 p-[18px]`}>
        <div className="flex items-center justify-between gap-3">
          <span className="flex flex-col gap-1">
            <span className="font-semibold">{matricula ? "Matrícula" : "Membership Anual"}</span>
            <span className="text-[13px] text-gris">
              Del {f(hoy)} al {f(fin)}
            </span>
          </span>
          <span className="text-lg font-semibold">{euros(matricula ?? cuota)}</span>
        </div>
        {matricula ? (
          <ul className="m-0 flex list-none flex-col gap-1.5 border-t border-white/[0.08] p-0 pt-3 text-[13px] text-[#B4B8BC]">
            <li className="flex justify-between gap-3">
              <span>Membership Anual · primer año</span>
              <span>{euros(cuota)}</span>
            </li>
            <li className="flex justify-between gap-3">
              <span>Saldo para tus eventos</span>
              <span>{euros(matricula - cuota)}</span>
            </li>
          </ul>
        ) : null}
        <span className="text-xs leading-normal text-[#8A9096]">
          Después, {euros(cuota)} al año con renovación automática. Puedes cancelarla cuando quieras desde Perfil. IVA incluido.
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-sm font-semibold">Facturar a</span>
        <div role="group" aria-label="Facturar a" className="flex gap-1 rounded-full border border-white/[0.08] bg-superficie-oscura p-1">
          {(["persona", "empresa"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tipo === t}
              onClick={() => setTipo(t)}
              className={`h-11 flex-1 rounded-full text-sm font-semibold ${tipo === t ? "bg-blanco text-negro" : "text-[#B4B8BC]"}`}
            >
              {t === "persona" ? "Persona" : "Empresa"}
            </button>
          ))}
        </div>
        <input type="hidden" name="tipo" value={tipo} />
        {fiscal && <input type="hidden" name="id" value={fiscal.id} />}
        <label className={ROTULO}>
          {tipo === "empresa" ? "Razón social" : "Nombre completo"}
          <input name="nombre_fiscal" required defaultValue={fiscal?.nombre_fiscal ?? (tipo === "persona" ? nombre : "")} key={tipo} className={CAMPO} />
        </label>
        <label className={ROTULO}>
          {tipo === "empresa" ? "CIF" : "NIF"}
          <input name="nif" required defaultValue={fiscal?.nif ?? ""} autoCapitalize="characters" className={CAMPO} />
        </label>
        <label className={ROTULO}>
          Dirección fiscal
          <input name="direccion" required defaultValue={fiscal?.direccion ?? ""} placeholder="Calle y número" autoComplete="street-address" className={CAMPO} />
        </label>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3">
          <label className={ROTULO}>
            Código postal
            <input name="codigo_postal" required defaultValue={fiscal?.codigo_postal ?? ""} inputMode="numeric" autoComplete="postal-code" className={CAMPO} />
          </label>
          <label className={ROTULO}>
            Ciudad
            <input name="ciudad" required defaultValue={fiscal?.ciudad ?? ""} autoComplete="address-level2" className={CAMPO} />
          </label>
        </div>
        <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
          <label className={ROTULO}>
            Provincia
            <input name="provincia" defaultValue={fiscal?.provincia ?? ""} autoComplete="address-level1" className={CAMPO} />
          </label>
          <label className={ROTULO}>
            País
            <input name="pais" defaultValue={fiscal?.pais ?? "ES"} className={CAMPO} />
          </label>
        </div>
      </div>

      {aviso.error && (
        <p role="alert" className="m-0 text-[13px] text-[#FF8A80]">
          {aviso.error}
        </p>
      )}
      <button type="submit" disabled={pendiente} className={BOTON_VERDE}>
        {pendiente ? "Abriendo el pago…" : `Pagar ${euros(matricula ?? cuota)} y activar`}
      </button>
      <span className="text-center text-xs leading-normal text-[#8A9096]">
        Pago seguro con Stripe: tarjeta, Apple Pay o Google Pay.
      </span>
    </form>
  );
}
