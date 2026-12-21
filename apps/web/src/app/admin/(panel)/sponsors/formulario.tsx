"use client";

import { useActionState, startTransition } from "react";
import { guardarSponsor, type EstadoFormulario } from "./acciones";
import { Tarjeta, BARRA_GUARDAR } from "@/components/admin/tarjeta";
import { SubirImagen } from "@/components/admin/subir-imagen";

export type SponsorFormulario = {
  id?: string;
  nombre?: string;
  nivel?: string;
  logo_url?: string | null;
  web_url?: string | null;
  texto?: string | null;
  orden?: number;
  activo?: boolean;
  categoria?: string | null;
  ventaja?: string | null;
  codigo?: string | null;
  condiciones?: string | null;
};

const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-1.5 text-[13px] font-semibold";

export function FormularioSponsor({ s }: { s: SponsorFormulario }) {
  const [estado, accion, guardando] = useActionState<EstadoFormulario, FormData>(guardarSponsor, {});
  return (
    <form
      // Se envía a mano (sin action=) para que React no reinicie el formulario al guardar:
      // ese reinicio devolvía los desplegables a su primera opción (p. ej. Tipo → Ruta).
      onSubmit={(ev) => {
        ev.preventDefault();
        const datos = new FormData(ev.currentTarget);
        startTransition(() => accion(datos));
      }}
      className="flex max-w-3xl flex-col gap-5">
      {s.id && <input type="hidden" name="id" value={s.id} />}
      <Tarjeta titulo="Sponsor">
      <div className="grid gap-4 md:grid-cols-2">
        <label className={ETIQ}>
          Nombre *
          <input name="nombre" required defaultValue={s.nombre} className={CAMPO} />
        </label>
        <label className={ETIQ}>
          Nivel
          <select name="nivel" defaultValue={s.nivel ?? "partner"} className={CAMPO}>
            <option value="main">Main sponsor</option>
            <option value="premium">Premium partner</option>
            <option value="partner">Partner</option>
            <option value="colaborador">Colaborador</option>
          </select>
          <span className="font-normal text-gris-oscuro">El Main sponsor sale aparte, a la izquierda, bajo el hero.</span>
        </label>
        <label className={ETIQ}>
          Web
          <input name="web_url" type="url" defaultValue={s.web_url ?? ""} placeholder="https://…" className={CAMPO} />
        </label>
        <label className={ETIQ}>
          Orden
          <input name="orden" type="number" defaultValue={s.orden ?? 0} className={CAMPO} />
          <span className="font-normal text-gris-oscuro">Los números más bajos salen primero.</span>
        </label>
        <label className={`${ETIQ} md:col-span-2`}>
          Texto (página Sponsors)
          <textarea name="texto" rows={3} defaultValue={s.texto ?? ""} className="w-full border border-linea bg-blanco px-3 py-2 text-[13px] outline-none focus:border-negro" />
        </label>
      </div>
      </Tarjeta>
      <Tarjeta titulo="Logo">
      <SubirImagen
        nombre="logo_url"
        etiqueta="Logo (PNG o SVG con fondo transparente, en oscuro)"
        valor={s.logo_url}
        carpeta="sponsors"
        proporcion="3 / 1"
        aceptar="image/png,image/svg+xml,image/webp,image/jpeg"
      />
      </Tarjeta>
      <Tarjeta titulo="Ventaja para Miembros (app)">
      <p className="text-[13px] text-gris-oscuro">Sale en la app, en Club → Ventajas. Si no escribes una ventaja, este sponsor no aparece allí.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <label className={ETIQ}>
          Categoría
          <input name="categoria" defaultValue={s.categoria ?? ""} placeholder="Hotel, Relojería, Neumáticos…" className={CAMPO} />
        </label>
        <label className={ETIQ}>
          Código de descuento
          <input name="codigo" defaultValue={s.codigo ?? ""} placeholder="SIXTER10" className={CAMPO} />
        </label>
        <label className={`${ETIQ} md:col-span-2`}>
          Ventaja
          <input name="ventaja" defaultValue={s.ventaja ?? ""} placeholder="15 % en estancias y late check-out." className={CAMPO} />
        </label>
        <label className={`${ETIQ} md:col-span-2`}>
          Condiciones
          <textarea name="condiciones" rows={2} defaultValue={s.condiciones ?? ""} placeholder="Cómo canjearla, fechas, límites…" className="w-full border border-linea bg-blanco px-3 py-2 text-[13px] outline-none focus:border-negro" />
        </label>
      </div>
      </Tarjeta>
      <Tarjeta titulo="Visibilidad">
      <label className="flex items-center gap-3 font-semibold">
        <input type="checkbox" name="activo" defaultChecked={s.activo ?? true} className="size-4" />
        Visible en la web
      </label>
      </Tarjeta>
      <div className={BARRA_GUARDAR}>
        <button disabled={guardando} className="rounded-full bg-verde px-5 py-2 font-bold text-blanco disabled:opacity-50">
          {guardando ? "Guardando…" : "Guardar"}
        </button>
        {estado.error && <p role="alert" className="font-semibold text-red-700">{estado.error}</p>}
        {estado.ok && <p role="status" className="font-semibold text-verde-texto">Guardado.</p>}
      </div>
    </form>
  );
}
