"use client";

import { useState, useTransition } from "react";
import { Tarjeta } from "@/components/admin/tarjeta";
import { vincularEventControl } from "./event-control-acciones";

export type EventoControl = { id: string; nombre: string; codigo: string | null; mes: string | null; usadoPor: string | null };

const CAMPO = "h-9 w-full max-w-md border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";

// Vínculo con Event Control: sus inscritos se llenan con las inscripciones de este evento.
export function EventControlEvento({ evento, actual, opciones, conector }: { evento: string; actual: string | null; opciones: EventoControl[]; conector: string | null }) {
  const [valor, setValor] = useState(actual ?? "");
  const [aviso, setAviso] = useState("");
  const [pendiente, empezar] = useTransition();
  const [copiado, setCopiado] = useState(false);

  return (
    <Tarjeta titulo="Event Control">
      <p className="text-[13px] text-gris-oscuro">
        Elige el evento de Event Control que corresponde a este. Las inscripciones de la app (con su estado, ticket, importe, coche y copiloto) aparecerán en sus Inscritos cada vez que
        alguien del equipo abra Event Control.
      </p>
      <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
        Evento en Event Control
        <select
          value={valor}
          disabled={pendiente}
          onChange={(e) => {
            const v = e.target.value;
            setValor(v);
            setAviso("");
            empezar(async () => {
              const r = await vincularEventControl(evento, v);
              setAviso(r.error ?? (v ? "Vinculado." : "Sin vincular."));
            });
          }}
          className={CAMPO}
        >
          <option value="">Sin vincular</option>
          {opciones.map((o) => (
            <option key={o.id} value={o.id}>
              {[o.codigo, o.nombre].filter(Boolean).join(" · ")}
              {o.mes ? ` (${o.mes})` : ""}
              {o.usadoPor ? ` · ya vinculado a «${o.usadoPor}»` : ""}
            </option>
          ))}
        </select>
      </label>
      {aviso && (
        <p role="status" className="text-[13px] font-semibold text-verde-texto">
          {aviso}
        </p>
      )}
      <p className="text-[13px] text-gris-oscuro">La lista se actualiza sola con los eventos que haya en Event Control cada vez que se abre.</p>
      {conector && (
        <details className="text-[13px]">
          <summary className="cursor-pointer font-semibold">Dirección del conector SIX2SIX (solo administradores)</summary>
          <div className="mt-2 flex flex-col gap-2">
            <p className="text-gris-oscuro">
              Se añade una vez en claude.ai como conector personalizado llamado <b>SIX2SIX</b>. Es privada: quien la tenga puede leer las inscripciones.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="max-w-full overflow-x-auto border border-linea bg-superficie px-2 py-1.5 break-all">{conector}</code>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(conector);
                    setCopiado(true);
                    setTimeout(() => setCopiado(false), 2000);
                  } catch {
                    setCopiado(false);
                  }
                }}
                className="rounded-full border border-negro px-3 py-1.5 font-bold"
              >
                {copiado ? "Copiada" : "Copiar"}
              </button>
            </div>
          </div>
        </details>
      )}
    </Tarjeta>
  );
}
