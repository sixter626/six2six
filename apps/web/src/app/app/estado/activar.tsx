"use client";

import { useState, useTransition } from "react";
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

export function Activar({ nombre, fiscal }: { nombre: string; fiscal: Fiscal }) {
  const [tipo, setTipo] = useState<"persona" | "empresa">(fiscal?.tipo ?? "persona");
  const [aviso, setAviso] = useState<{ ok?: string; error?: string }>({});
  const [pendiente, empezar] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const datos = new FormData(e.currentTarget);
        empezar(async () => {
          setAviso({});
          const r = await guardarFiscal(datos);
          setAviso(r.error ? { error: r.error } : { ok: "Datos de facturación guardados." });
        });
      }}
      className="flex flex-col gap-6"
    >
      <div className={`${CAJA} flex items-center justify-between gap-3 p-[18px]`}>
        <span className="flex flex-col gap-1">
          <span className="font-semibold">Membership Anual</span>
          <span className="text-[13px] text-gris">
            Del {f(hoy)} al {f(fin)}
          </span>
        </span>
        <span className="text-right text-[13px] text-gris">Importe por confirmar</span>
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
        <button type="submit" disabled={pendiente} className="self-start text-sm font-semibold text-verde disabled:opacity-50">
          {pendiente ? "Guardando…" : "Guardar datos de facturación"}
        </button>
        {aviso.ok && <p className="m-0 text-[13px] text-verde">{aviso.ok}</p>}
        {aviso.error && (
          <p role="alert" className="m-0 text-[13px] text-[#FF8A80]">
            {aviso.error}
          </p>
        )}
      </div>

      <button type="button" disabled className={BOTON_VERDE}>
        Pagar y activar
      </button>
      <span className="text-center text-xs leading-normal text-[#8A9096]">
        El pago con Stripe (tarjeta, Apple Pay y Google Pay) se activa en cuanto conectemos la cuenta. Recibirás la factura en tu email y en Perfil.
      </span>
    </form>
  );
}
