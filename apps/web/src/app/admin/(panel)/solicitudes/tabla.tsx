"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ESTADOS, NIVELES, fechaHora } from "./comun";

type Fila = {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  poblacion: string;
  coche: string;
  padrino: string;
  estado: string;
  nivel: string;
  fecha: string;
};
type Col = "fecha" | "nombre" | "coche" | "estado";

const RAPIDOS: [string, string][] = [
  ["", "Todas"],
  ["nueva", "Nuevas"],
  ["en_revision", "En revisión"],
  ["aprobada", "Aprobadas"],
  ["rechazada", "Rechazadas"],
];

export function TablaSolicitudes({ filas }: { filas: Fila[] }) {
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("");
  const [orden, setOrden] = useState<{ col: Col; asc: boolean }>({ col: "fecha", asc: false });

  const cuenta = (e: string) => (e ? filas.filter((f) => f.estado === e).length : filas.length);
  const visibles = useMemo(() => {
    const t = q.trim().toLowerCase();
    const l = filas.filter(
      (f) =>
        (!estado || f.estado === estado) &&
        (!t || [f.nombre, f.email, f.telefono, f.coche, f.padrino, f.poblacion].some((x) => x.toLowerCase().includes(t))),
    );
    const v = (f: Fila) => (orden.col === "fecha" ? f.fecha : orden.col === "estado" ? f.estado : f[orden.col].toLowerCase());
    return l.sort((a, b) => (orden.asc ? 1 : -1) * v(a).localeCompare(v(b), "es"));
  }, [filas, q, estado, orden]);

  const th = (col: Col, children: string) => {
    const act = orden.col === col;
    return (
      <th key={col} className="py-3 pr-4" aria-sort={act ? (orden.asc ? "ascending" : "descending") : "none"}>
        <button
          type="button"
          onClick={() => setOrden((o) => ({ col, asc: o.col === col ? !o.asc : col !== "fecha" }))}
          className={`inline-flex cursor-pointer items-center gap-1 uppercase ${act ? "text-negro" : ""}`}
        >
          {children} <span className={act ? "" : "opacity-30"}>{act ? (orden.asc ? "↑" : "↓") : "↕"}</span>
        </button>
      </th>
    );
  };

  return (
    <section className="tarjeta flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {RAPIDOS.map(([v, t]) => (
            <button
              key={t}
              type="button"
              onClick={() => setEstado(v)}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold ${estado === v ? "border-negro bg-negro text-blanco" : "border-linea bg-blanco"}`}
            >
              {t} <span className="opacity-60">{cuenta(v)}</span>
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nombre, email, coche, padrino…"
          className="h-9 w-full rounded-[5px] border border-linea bg-blanco px-3 text-[13px] md:w-80"
        />
      </div>

      {filas.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-gris-oscuro">Aún no ha llegado ninguna solicitud desde la web.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[13px]">
            <thead className="border-b border-linea text-[11px] font-semibold tracking-[0.08em] text-gris-oscuro">
              <tr>
                {th("fecha", "Fecha")}
                {th("nombre", "Candidato")}
                {th("coche", "Deportivo")}
                <th className="py-3 pr-4 uppercase">Padrino</th>
                <th className="py-3 pr-4 uppercase">Nivel</th>
                {th("estado", "Estado")}
              </tr>
            </thead>
            <tbody>
              {visibles.map((f) => (
                <tr key={f.id} className="relative border-b border-linea last:border-0 hover:bg-superficie">
                  <td className="py-3 pr-4 whitespace-nowrap text-gris-oscuro">{fechaHora(f.fecha)}</td>
                  <td className="py-3 pr-4">
                    <Link href={`/admin/solicitudes/${f.id}`} className="font-semibold after:absolute after:inset-0">
                      {f.nombre}
                    </Link>
                    <div className="text-gris-oscuro">
                      {f.email}
                      {f.poblacion ? ` · ${f.poblacion}` : ""}
                    </div>
                  </td>
                  <td className="py-3 pr-4">{f.coche}</td>
                  <td className="py-3 pr-4">{f.padrino || <span className="text-gris-oscuro">—</span>}</td>
                  <td className="py-3 pr-4">{NIVELES[f.nivel] ?? f.nivel}</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${ESTADOS[f.estado]?.clase ?? ""}`}>{ESTADOS[f.estado]?.t ?? f.estado}</span>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gris-oscuro">
                    Ninguna solicitud con estos filtros.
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
