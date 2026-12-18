"use client";

import { useState, useTransition } from "react";
import { Tarjeta } from "@/components/admin/tarjeta";
import { guardarNotas, revisar, type EstadoSolicitud, type Nivel } from "../acciones";
import { ESTADOS } from "../comun";

const CAMPO = "h-10 w-full rounded-[5px] border border-linea bg-blanco px-3 text-[14px]";
const AREA = "w-full rounded-[5px] border border-linea bg-blanco px-3 py-2 text-[14px]";

export function Revision(p: {
  id: string;
  estado: string;
  nivel: string;
  motivo: string;
  notas: string;
  revisada: string;
  invitacion: string;
}) {
  const [nivel, setNivel] = useState<Nivel>(p.nivel === "insider" ? "insider" : "sixter");
  const [rechazando, setRechazando] = useState(false);
  const [motivo, setMotivo] = useState(p.motivo);
  const [notas, setNotas] = useState(p.notas);
  const [aviso, setAviso] = useState<{ ok?: string; error?: string }>({});
  const [pendiente, empezar] = useTransition();

  const accion = (estado: EstadoSolicitud, texto: string) =>
    empezar(async () => {
      setAviso({});
      const r = await revisar(p.id, estado, nivel, estado === "rechazada" ? motivo : undefined);
      if (r.error) setAviso({ error: r.error });
      else {
        setAviso({ ok: texto });
        setRechazando(false);
      }
    });

  const resuelta = p.estado === "aprobada" || p.estado === "rechazada";
  const boton = "h-10 rounded-full px-5 text-[14px] font-bold disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6 lg:sticky lg:top-6">
      <Tarjeta titulo="Revisión">
        <div className="flex flex-col gap-4">
          <p className="m-0 text-[13px]">
            Estado: <strong>{ESTADOS[p.estado]?.t ?? p.estado}</strong>
            {p.revisada && <span className="text-gris-oscuro"> · {p.revisada}</span>}
          </p>
          {p.estado === "rechazada" && p.motivo && (
            <p className="m-0 rounded-[5px] bg-superficie p-3 text-[13px]">
              <strong>Motivo:</strong> {p.motivo}
            </p>
          )}
          {p.invitacion && (
            <p className="m-0 rounded-[5px] bg-superficie p-3 text-[13px]">
              <strong>Invitación a la app:</strong> {p.invitacion}
            </p>
          )}

          <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
            Nivel
            <select value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)} className={CAMPO} disabled={pendiente}>
              <option value="sixter">Sixter</option>
              <option value="insider">Sixter Insider</option>
            </select>
          </label>

          {rechazando ? (
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
                Motivo del rechazo
                <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} className={AREA} autoFocus />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={pendiente} onClick={() => accion("rechazada", "Solicitud rechazada.")} className={`${boton} bg-[#9B2C2C] text-blanco`}>
                  Confirmar rechazo
                </button>
                <button type="button" onClick={() => setRechazando(false)} className={`${boton} border border-linea bg-blanco`}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {p.estado !== "aprobada" && (
                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() => accion("aprobada", "Solicitud aprobada. La invitación a la app queda preparada.")}
                  className={`${boton} bg-verde text-blanco`}
                >
                  Aprobar
                </button>
              )}
              {p.estado !== "rechazada" && (
                <button type="button" disabled={pendiente} onClick={() => setRechazando(true)} className={`${boton} border border-[#9B2C2C] bg-blanco text-[#9B2C2C]`}>
                  Rechazar
                </button>
              )}
              {p.estado === "nueva" && (
                <button type="button" disabled={pendiente} onClick={() => accion("en_revision", "Marcada en revisión.")} className={`${boton} border border-linea bg-blanco`}>
                  Marcar en revisión
                </button>
              )}
              {resuelta && (
                <button type="button" disabled={pendiente} onClick={() => accion("en_revision", "Vuelve a estar en revisión.")} className={`${boton} border border-linea bg-blanco`}>
                  Volver a revisión
                </button>
              )}
              {p.estado === "aprobada" && nivel !== p.nivel && (
                <button type="button" disabled={pendiente} onClick={() => accion("aprobada", "Nivel actualizado.")} className={`${boton} bg-verde text-blanco`}>
                  Guardar nivel
                </button>
              )}
            </div>
          )}
          {aviso.ok && <p className="m-0 text-[13px] font-semibold text-verde-texto">{aviso.ok}</p>}
          {aviso.error && <p className="m-0 text-[13px] font-semibold text-red-700">{aviso.error}</p>}
        </div>
      </Tarjeta>

      <Tarjeta titulo="Notas internas" ayuda="Solo las ve el equipo.">
        <div className="flex flex-col gap-3">
          <textarea value={notas} onChange={(e) => setNotas(e.target.value)} rows={5} className={AREA} placeholder="Quién le conoce, llamada, impresiones…" />
          <button
            type="button"
            disabled={pendiente || notas === p.notas}
            onClick={() =>
              empezar(async () => {
                setAviso({});
                const r = await guardarNotas(p.id, notas);
                setAviso(r.error ? { error: r.error } : { ok: "Notas guardadas." });
              })
            }
            className={`${boton} self-start border border-negro bg-blanco`}
          >
            Guardar notas
          </button>
        </div>
      </Tarjeta>
    </div>
  );
}
