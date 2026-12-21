"use client";

import { useState, useTransition } from "react";
import { Tarjeta } from "@/components/admin/tarjeta";
import { borrarTicket, guardarTicket, guardarTransferencia } from "./tickets-acciones";

export type Ticket = {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  iva: "incluido" | "mas_iva" | "exento";
  iva_porcentaje: number;
  plazas: number | null;
  venta_inicio: string; // datetime-local
  venta_fin: string;
  pago_tarjeta: boolean;
  pago_transferencia: boolean;
  requiere_aprobacion: boolean;
  con_coche: boolean;
  activo: boolean;
  ocupados: number;
};
export type Transferencia = { titular: string; iban: string; banco: string; nota: string };

const CAMPO = "h-10 w-full rounded-[5px] border border-linea bg-blanco px-3 text-[13px]";
const ETIQ = "flex flex-col gap-1.5 text-[13px] font-semibold";
const euros = (n: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);
const IVA: Record<Ticket["iva"], string> = { incluido: "IVA incluido", mas_iva: "+ IVA", exento: "Sin IVA" };
const fecha = (s: string) => (s ? new Date(s).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");

function Etiqueta({ children, tono = "gris" }: { children: React.ReactNode; tono?: "gris" | "verde" | "ambar" }) {
  const c = { gris: "bg-superficie text-gris-oscuro", verde: "bg-[#DFF3E8] text-verde-texto", ambar: "bg-[#FFF1C2] text-[#7A5B00]" }[tono];
  return <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${c}`}>{children}</span>;
}

function FormTicket({ evento, t, alTerminar }: { evento: string; t?: Ticket; alTerminar: () => void }) {
  const [error, setError] = useState("");
  const [pendiente, empezar] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const datos = new FormData(e.currentTarget);
        empezar(async () => {
          const r = await guardarTicket(datos);
          if (r.error) setError(r.error);
          else alTerminar();
        });
      }}
      className="flex flex-col gap-4 rounded-[10px] border border-linea bg-superficie p-4"
    >
      <input type="hidden" name="evento_id" value={evento} />
      {t && <input type="hidden" name="id" value={t.id} />}
      <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
        <label className={ETIQ}>
          Nombre del ticket
          <input name="nombre" required defaultValue={t?.nombre ?? ""} placeholder="Ticket piloto, Habitación doble…" className={CAMPO} />
        </label>
        <label className={ETIQ}>
          Importe (€)
          <input name="precio" required inputMode="decimal" defaultValue={t ? String(t.precio).replace(".", ",") : ""} placeholder="185,00" className={CAMPO} />
        </label>
        <label className={ETIQ}>
          IVA
          <select name="iva" defaultValue={t?.iva ?? "incluido"} className={CAMPO}>
            <option value="incluido">IVA incluido</option>
            <option value="mas_iva">+ IVA (21 %) al pagar</option>
            <option value="exento">Sin IVA (exento)</option>
          </select>
        </label>
      </div>
      <label className={ETIQ}>
        Qué incluye · opcional
        <input name="descripcion" defaultValue={t?.descripcion ?? ""} placeholder="Coche y piloto · comida incluida" className={CAMPO} />
      </label>
      <div className="grid gap-4 md:grid-cols-3">
        <label className={ETIQ}>
          Tickets disponibles
          <input name="plazas" type="number" min={1} defaultValue={t?.plazas ?? ""} placeholder="Sin límite" className={CAMPO} />
        </label>
        <label className={ETIQ}>
          Inicio de la venta
          <input name="venta_inicio" type="datetime-local" defaultValue={t?.venta_inicio ?? ""} className={CAMPO} />
        </label>
        <label className={ETIQ}>
          Fin de la venta
          <input name="venta_fin" type="datetime-local" defaultValue={t?.venta_fin ?? ""} className={CAMPO} />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <fieldset className="flex flex-col gap-2 text-[13px]">
          <legend className="mb-1.5 font-semibold">Forma de pago</legend>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="pago_tarjeta" defaultChecked={t?.pago_tarjeta ?? true} className="h-4 w-4 accent-verde" /> Tarjeta (Stripe, Apple Pay, Google Pay)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="pago_transferencia" defaultChecked={t?.pago_transferencia ?? false} className="h-4 w-4 accent-verde" /> Transferencia bancaria
          </label>
        </fieldset>
        <fieldset className="flex flex-col gap-2 text-[13px]">
          <legend className="mb-1.5 font-semibold">Inscripción</legend>
          <label className="flex items-center gap-2">
            <input type="radio" name="modo" value="directa" defaultChecked={!t?.requiere_aprobacion} className="h-4 w-4 accent-verde" /> Directa: se inscribe y paga (rutas)
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="modo" value="aprobacion" defaultChecked={t?.requiere_aprobacion ?? false} className="h-4 w-4 accent-verde" /> Con aprobación del equipo antes de pagar (Collection, ET)
          </label>
        </fieldset>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="con_coche" defaultChecked={t?.con_coche ?? true} className="h-4 w-4 accent-verde" /> Pide elegir coche del garaje
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="activo" defaultChecked={t?.activo ?? true} className="h-4 w-4 accent-verde" /> Visible en la app
        </label>
      </div>
      {error && <p className="m-0 text-[13px] font-semibold text-red-700">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={pendiente} className="h-10 rounded-full bg-negro px-5 text-[13px] font-bold text-blanco disabled:opacity-50">
          {pendiente ? "Guardando…" : t ? "Guardar ticket" : "Añadir ticket"}
        </button>
        <button type="button" onClick={alTerminar} className="h-10 rounded-full border border-linea bg-blanco px-5 text-[13px] font-semibold">
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function TicketsEvento({ evento, tickets, transferencia }: { evento: string; tickets: Ticket[]; transferencia: Transferencia }) {
  const [editando, setEditando] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const [pendiente, empezar] = useTransition();
  const [verBanco, setVerBanco] = useState(false);
  const usaTransferencia = tickets.some((t) => t.pago_transferencia);

  return (
    <Tarjeta
      titulo="Tickets"
      ayuda="Lo que se puede comprar en la app para este evento. Cada Miembro compra un ticket por evento."
      accion={
        editando !== "nuevo" && (
          <button type="button" onClick={() => setEditando("nuevo")} className="h-9 rounded-full bg-negro px-4 text-[13px] font-bold text-blanco">
            + Añadir ticket
          </button>
        )
      }
    >
      {editando === "nuevo" && <FormTicket evento={evento} alTerminar={() => setEditando(null)} />}
      {tickets.length === 0 && editando !== "nuevo" && <p className="text-[13px] text-gris-oscuro">Aún no hay tickets: la inscripción en la app está cerrada.</p>}
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {tickets.map((t) =>
          editando === t.id ? (
            <li key={t.id}>
              <FormTicket evento={evento} t={t} alTerminar={() => setEditando(null)} />
            </li>
          ) : (
            <li key={t.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-linea p-4 ${t.activo ? "" : "opacity-60"}`}>
              <div className="flex min-w-0 flex-col gap-1.5">
                <span className="flex flex-wrap items-center gap-2">
                  <strong className="text-[15px]">{t.nombre}</strong>
                  <span className="text-[15px] font-semibold">{euros(t.precio)}</span>
                  <span className="text-[12px] text-gris-oscuro">{IVA[t.iva]}</span>
                </span>
                <span className="flex flex-wrap gap-1.5">
                  <Etiqueta tono={t.requiere_aprobacion ? "ambar" : "verde"}>{t.requiere_aprobacion ? "Con aprobación" : "Inscripción directa"}</Etiqueta>
                  {t.pago_tarjeta && <Etiqueta>Tarjeta</Etiqueta>}
                  {t.pago_transferencia && <Etiqueta>Transferencia</Etiqueta>}
                  {!t.activo && <Etiqueta>Oculto</Etiqueta>}
                </span>
                <span className="text-[12px] text-gris-oscuro">
                  {t.plazas ? `${t.ocupados} de ${t.plazas} vendidos o reservados` : `${t.ocupados} vendidos o reservados · sin límite`}
                  {t.venta_inicio || t.venta_fin
                    ? ` · Venta ${t.venta_inicio ? `desde ${fecha(t.venta_inicio)}` : ""}${t.venta_fin ? ` hasta ${fecha(t.venta_fin)}` : ""}`
                    : " · Venta abierta"}
                </span>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditando(t.id)} className="h-9 rounded-full border border-linea px-4 text-[13px] font-semibold">
                  Editar
                </button>
                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() =>
                    empezar(async () => {
                      setAviso("");
                      const r = await borrarTicket(t.id, evento);
                      if (r.error) setAviso(r.error);
                    })
                  }
                  className="h-9 rounded-full border border-linea px-4 text-[13px] font-semibold text-gris-oscuro hover:border-red-700 hover:text-red-700"
                >
                  Borrar
                </button>
              </div>
            </li>
          ),
        )}
      </ul>
      {aviso && <p className="m-0 text-[13px] font-semibold text-red-700">{aviso}</p>}

      <div className="border-t border-linea pt-4">
        <button type="button" onClick={() => setVerBanco((v) => !v)} className="text-[13px] font-semibold underline">
          Datos para pagos por transferencia {transferencia.iban ? `· ${transferencia.iban}` : usaTransferencia ? "· ¡Faltan!" : ""}
        </button>
        {verBanco && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const datos = new FormData(e.currentTarget);
              empezar(async () => {
                const r = await guardarTransferencia(datos);
                setAviso(r.error ?? "");
                if (!r.error) setVerBanco(false);
              });
            }}
            className="mt-3 grid gap-4 md:grid-cols-2"
          >
            <p className="m-0 text-[12px] text-gris-oscuro md:col-span-2">Comunes a todos los eventos. Se enseñan en la app a quien elige pagar por transferencia.</p>
            <label className={ETIQ}>
              Titular
              <input name="titular" defaultValue={transferencia.titular} className={CAMPO} />
            </label>
            <label className={ETIQ}>
              IBAN
              <input name="iban" defaultValue={transferencia.iban} placeholder="ES00 0000 0000 0000 0000 0000" className={CAMPO} />
            </label>
            <label className={ETIQ}>
              Banco
              <input name="banco" defaultValue={transferencia.banco} className={CAMPO} />
            </label>
            <label className={ETIQ}>
              Nota para el Miembro · opcional
              <input name="nota" defaultValue={transferencia.nota} placeholder="Envía el justificante a…" className={CAMPO} />
            </label>
            <button type="submit" disabled={pendiente} className="h-10 self-start rounded-full bg-negro px-5 text-[13px] font-bold text-blanco disabled:opacity-50">
              Guardar datos bancarios
            </button>
          </form>
        )}
      </div>
    </Tarjeta>
  );
}
