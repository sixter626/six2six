"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reintentarFactura, revisarInscripcion } from "./acciones";

export type FilaInscripcion = {
  id: string;
  estado: string;
  metodo: string | null;
  total: number;
  saldo: number;
  acompanantes: number;
  posicion: number | null;
  motivo: string | null;
  fecha: string;
  evento: string;
  ticket: string;
  miembro: string;
  email: string;
  telefono: string;
  numero: number | null;
  coche: string;
  copiloto: string;
  factura: string;
};

const ESTADOS: Record<string, { t: string; c: string }> = {
  solicitada: { t: "Por aprobar", c: "bg-[#FFF1C2] text-[#7A5B00]" },
  pendiente_pago: {
    t: "Pendiente de pago",
    c: "bg-superficie text-gris-oscuro",
  },
  pagada: { t: "Pagada", c: "bg-[#DFF3E8] text-verde-texto" },
  lista_espera: { t: "Lista de espera", c: "bg-superficie text-gris-oscuro" },
  oferta: { t: "Plaza ofrecida", c: "bg-[#FFF1C2] text-[#7A5B00]" },
  rechazada: { t: "Rechazada", c: "bg-[#F3E1E1] text-[#9B2C2C]" },
  cancelada: { t: "Cancelada", c: "bg-[#F3E1E1] text-[#9B2C2C]" },
  reembolsada: { t: "Reembolsada", c: "bg-[#F3E1E1] text-[#9B2C2C]" },
};
const RAPIDOS: [string, string][] = [
  ["", "Todas"],
  ["revisar", "Por revisar"],
  ["pagada", "Pagadas"],
  ["pendiente_pago", "Pendientes de pago"],
  ["lista_espera", "Lista de espera"],
  ["rechazada", "Rechazadas"],
];
const euros = (n: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(
    n,
  );
const porRevisar = (f: FilaInscripcion) =>
  f.estado === "solicitada" ||
  (f.estado === "pendiente_pago" && f.metodo === "transferencia");

export function TablaInscripciones({
  filas,
  eventos,
  evento,
}: {
  filas: FilaInscripcion[];
  eventos: { id: string; titulo: string }[];
  evento: string;
}) {
  const router = useRouter();
  const [estado, setEstado] = useState("");
  const [q, setQ] = useState("");
  const [rechazando, setRechazando] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [aviso, setAviso] = useState("");
  const [pendiente, empezar] = useTransition();

  const filtro = (f: FilaInscripcion, e: string) =>
    e === "revisar" ? porRevisar(f) : !e || f.estado === e;
  const visibles = useMemo(() => {
    const t = q.trim().toLowerCase();
    return filas.filter(
      (f) =>
        filtro(f, estado) &&
        (!t ||
          [f.miembro, f.email, f.coche, f.evento].some((x) =>
            x.toLowerCase().includes(t),
          )),
    );
  }, [filas, estado, q]);
  const pagadas = filas.filter((f) => f.estado === "pagada");

  const accion = (
    id: string,
    a: "aprobar" | "rechazar" | "pagada" | "cancelar",
    m?: string,
  ) =>
    empezar(async () => {
      setAviso("");
      const r = await revisarInscripcion(id, a, m);
      if (r.error) setAviso(r.error);
      else {
        setRechazando(null);
        setMotivo("");
      }
    });

  const boton =
    "h-8 rounded-full px-3 text-[12px] font-bold disabled:opacity-50";

  return (
    <section className="tarjeta flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={evento}
          onChange={(e) =>
            router.push(
              e.target.value
                ? `/admin/inscripciones?evento=${e.target.value}`
                : "/admin/inscripciones",
            )
          }
          className="h-9 rounded-[5px] border border-linea bg-blanco px-3 text-[13px]"
        >
          <option value="">Todos los eventos</option>
          {eventos.map((e) => (
            <option key={e.id} value={e.id}>
              {e.titulo}
            </option>
          ))}
        </select>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar Miembro, email o coche…"
          className="h-9 w-full rounded-[5px] border border-linea bg-blanco px-3 text-[13px] md:w-72"
        />
        {evento && (
          <span className="text-[13px] text-gris-oscuro md:ml-auto">
            {pagadas.length} pagadas ·{" "}
            {euros(pagadas.reduce((s, f) => s + f.total, 0))}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {RAPIDOS.map(([v, t]) => (
          <button
            key={t}
            type="button"
            onClick={() => setEstado(v)}
            className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold ${estado === v ? "border-negro bg-negro text-blanco" : "border-linea bg-blanco"}`}
          >
            {t}{" "}
            <span className="opacity-60">
              {filas.filter((f) => filtro(f, v)).length}
            </span>
          </button>
        ))}
      </div>
      {aviso && (
        <p className="m-0 text-[13px] font-semibold text-red-700">{aviso}</p>
      )}
      {filas.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-gris-oscuro">
          Aún no hay inscripciones{evento ? " en este evento" : ""}.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-[13px]">
            <thead className="border-b border-linea text-[11px] font-semibold tracking-[0.08em] text-gris-oscuro uppercase">
              <tr>
                <th className="py-3 pr-4">Miembro</th>
                {!evento && <th className="py-3 pr-4">Evento</th>}
                <th className="py-3 pr-4">Ticket</th>
                <th className="py-3 pr-4">Coche</th>
                <th className="py-3 pr-4">Importe</th>
                <th className="py-3 pr-4">Estado</th>
                <th className="py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((f) => (
                <tr
                  key={f.id}
                  className="border-b border-linea align-top last:border-0"
                >
                  <td className="py-3 pr-4">
                    <div className="font-semibold">
                      {f.miembro}
                      {f.numero ? (
                        <span className="font-normal text-gris-oscuro">
                          {" "}
                          · Nº {String(f.numero).padStart(5, "0")}
                        </span>
                      ) : null}
                    </div>
                    <div className="text-gris-oscuro">{f.email}</div>
                    {f.telefono && (
                      <div className="text-gris-oscuro">{f.telefono}</div>
                    )}
                  </td>
                  {!evento && <td className="py-3 pr-4">{f.evento}</td>}
                  <td className="py-3 pr-4">
                    {f.ticket}
                    {f.acompanantes ? (
                      <div className="text-gris-oscuro">
                        + {f.acompanantes} acomp.
                      </div>
                    ) : null}
                    {f.copiloto && (
                      <div className="text-gris-oscuro">
                        Copiloto: {f.copiloto}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {f.coche || <span className="text-gris-oscuro">—</span>}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {euros(f.total)}
                    {f.saldo > 0 && (
                      <div className="text-gris-oscuro">
                        {euros(f.saldo)} con saldo
                      </div>
                    )}
                    {f.metodo && (
                      <div className="text-gris-oscuro">
                        {f.metodo === "transferencia"
                          ? "Transferencia"
                          : "Tarjeta"}
                      </div>
                    )}
                    {f.factura.startsWith("Factura") && (
                      <div className="text-verde-texto">{f.factura}</div>
                    )}
                    {f.estado === "pagada" &&
                      (f.factura === "error" || f.factura === "") &&
                      f.total - f.saldo > 0 && (
                        <button
                          type="button"
                          disabled={pendiente}
                          onClick={() =>
                            empezar(async () => {
                              const r = await reintentarFactura(f.id);
                              setAviso(r.error ?? "");
                              router.refresh();
                            })
                          }
                          className="mt-1 text-[12px] font-bold text-[#9B2C2C] underline"
                        >
                          {f.factura === "error"
                            ? "Error en factura · Reintentar"
                            : "Crear factura"}
                        </button>
                      )}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[12px] font-bold whitespace-nowrap ${ESTADOS[f.estado]?.c ?? ""}`}
                    >
                      {ESTADOS[f.estado]?.t ?? f.estado}
                      {f.estado === "lista_espera" && f.posicion
                        ? ` · ${f.posicion}º`
                        : ""}
                    </span>
                    {f.motivo && (
                      <div className="mt-1.5 max-w-[220px] text-[12px] text-gris-oscuro">
                        {f.motivo}
                      </div>
                    )}
                  </td>
                  <td className="py-3">
                    {rechazando === f.id ? (
                      <div className="flex w-[240px] flex-col gap-2">
                        <textarea
                          value={motivo}
                          onChange={(e) => setMotivo(e.target.value)}
                          rows={2}
                          placeholder="Motivo (lo verá el Miembro)"
                          className="rounded-[5px] border border-linea p-2 text-[13px]"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={pendiente}
                            onClick={() => accion(f.id, "rechazar", motivo)}
                            className={`${boton} bg-[#9B2C2C] text-blanco`}
                          >
                            Rechazar
                          </button>
                          <button
                            type="button"
                            onClick={() => setRechazando(null)}
                            className={`${boton} border border-linea`}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {f.estado === "solicitada" && (
                          <button
                            type="button"
                            disabled={pendiente}
                            onClick={() => accion(f.id, "aprobar")}
                            className={`${boton} bg-verde text-blanco`}
                          >
                            Aprobar
                          </button>
                        )}
                        {f.estado === "pendiente_pago" &&
                          f.metodo === "transferencia" && (
                            <button
                              type="button"
                              disabled={pendiente}
                              onClick={() => accion(f.id, "pagada")}
                              className={`${boton} bg-verde text-blanco`}
                            >
                              Transferencia recibida
                            </button>
                          )}
                        {[
                          "solicitada",
                          "pendiente_pago",
                          "lista_espera",
                          "oferta",
                        ].includes(f.estado) && (
                          <button
                            type="button"
                            onClick={() => setRechazando(f.id)}
                            className={`${boton} border border-[#9B2C2C] text-[#9B2C2C]`}
                          >
                            Rechazar
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-gris-oscuro"
                  >
                    Ninguna inscripción con estos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
