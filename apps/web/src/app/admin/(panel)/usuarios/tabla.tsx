"use client";

import { useMemo, useState, useTransition } from "react";
import { actualizarUsuario, asignarRol, cambiarEuropeTours, type Rol } from "./acciones";

type Fila = { id: string; nombre: string; email: string; rol: Rol; estado: string; nivel: string; numero: number | null; et: number; alta: string };

const ESTADOS: Record<string, string> = {
  sin_acceso: "Sin acceso",
  en_revision: "En revisión",
  invitado: "Invitado",
  activo: "Activo",
  caducado: "Caducado",
  baja: "Baja",
};
const NIVELES: Record<string, string> = { sixter: "Sixter", insider: "Sixter Insider" };
const ROLES: Record<Rol, string> = { miembro: "Miembro", editor: "Editor", admin: "Administrador" };
const CAMPO = "h-8 w-full rounded-[5px] border border-linea bg-blanco px-2 text-[13px] text-negro";
type Col = "nombre" | "rol" | "estado" | "nivel" | "alta";

// Todas las personas con cuenta (web y app): rol, estado de Miembro y nivel, con filtros y orden.
export function TablaUsuarios({ filas, yo }: { filas: Fila[]; yo: string }) {
  const [q, setQ] = useState("");
  const [fRol, setFRol] = useState("");
  const [fEstado, setFEstado] = useState("");
  const [fNivel, setFNivel] = useState("");
  const [orden, setOrden] = useState<{ col: Col; asc: boolean }>({ col: "alta", asc: false });
  const [error, setError] = useState("");
  const [pendiente, empezar] = useTransition();

  const visibles = useMemo(() => {
    const t = q.trim().toLowerCase();
    const l = filas.filter(
      (f) =>
        (!t || f.nombre.toLowerCase().includes(t) || f.email.toLowerCase().includes(t)) &&
        (!fRol || f.rol === fRol) &&
        (!fEstado || f.estado === fEstado) &&
        (!fNivel || f.nivel === fNivel),
    );
    const v = (f: Fila) => (orden.col === "alta" ? f.alta : orden.col === "nombre" ? (f.nombre || f.email).toLowerCase() : String(f[orden.col]));
    return l.sort((a, b) => (orden.asc ? 1 : -1) * v(a).localeCompare(v(b), "es"));
  }, [filas, q, fRol, fEstado, fNivel, orden]);

  const cambiar = (fn: () => Promise<{ error?: string }>) =>
    empezar(async () => {
      setError("");
      const r = await fn();
      if (r.error) setError(r.error);
    });

  const Th = ({ col, children }: { col: Col; children: string }) => {
    const act = orden.col === col;
    return (
      <th className="py-3 pr-4" aria-sort={act ? (orden.asc ? "ascending" : "descending") : "none"}>
        <button type="button" onClick={() => setOrden((o) => ({ col, asc: o.col === col ? !o.asc : col !== "alta" }))} className={`inline-flex cursor-pointer items-center gap-1 uppercase ${act ? "text-negro" : ""}`}>
          {children} <span className={act ? "" : "opacity-30"}>{act ? (orden.asc ? "↑" : "↓") : "↕"}</span>
        </button>
      </th>
    );
  };

  return (
    <section className="tarjeta flex flex-col gap-4 !p-0">
      <div className="flex flex-col gap-1 px-5 pt-5">
        <h2 className="tarjeta-titulo">Usuarios de la web y la app</h2>
        <p className="text-[13px] text-gris-oscuro">
          Personas con cuenta. El rol decide el acceso al panel; el estado y el nivel, su Membership Anual en la app. Cambiar el rol a Editor o Administrador le da acceso al
          panel.
        </p>
      </div>
      {error && <p role="alert" className="px-5 text-[13px] text-red-700">{error}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-y border-linea bg-superficie text-xs font-bold tracking-widest text-gris-oscuro">
              <th className="py-3 pr-4 pl-5">
                <button type="button" onClick={() => setOrden((o) => ({ col: "nombre", asc: o.col === "nombre" ? !o.asc : true }))} className="inline-flex cursor-pointer items-center gap-1 uppercase">
                  Persona <span className={orden.col === "nombre" ? "" : "opacity-30"}>{orden.col === "nombre" ? (orden.asc ? "↑" : "↓") : "↕"}</span>
                </button>
              </th>
              <Th col="rol">Rol</Th>
              <Th col="estado">Estado</Th>
              <Th col="nivel">Nivel</Th>
              <th className="py-3 pr-4 uppercase" title="Europe Tour hechos antes de la app. Cuentan para el rango.">ET previos</th>
              <Th col="alta">Alta</Th>
            </tr>
            <tr className="border-b border-linea">
              <th className="py-2 pr-4 pl-5">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nombre o email" aria-label="Buscar" className={CAMPO} />
              </th>
              {[
                [fRol, setFRol, ROLES, "Filtrar por rol"],
                [fEstado, setFEstado, ESTADOS, "Filtrar por estado"],
                [fNivel, setFNivel, NIVELES, "Filtrar por nivel"],
              ].map(([v, set, opciones, et]) => (
                <th key={et as string} className="py-2 pr-4">
                  <select value={v as string} onChange={(e) => (set as (x: string) => void)(e.target.value)} aria-label={et as string} className={CAMPO}>
                    <option value="">Todos</option>
                    {Object.entries(opciones as Record<string, string>).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                </th>
              ))}
              <th className="py-2 pr-4" />
              <th className="py-2 pr-5" />
            </tr>
          </thead>
          <tbody>
            {visibles.map((f) => {
              const soyYo = f.email.toLowerCase() === yo.toLowerCase();
              return (
                <tr key={f.id} className="border-b border-linea last:border-0">
                  <td className="py-3 pr-4 pl-5">
                    <span className="block font-semibold">{f.nombre || "—"}</span>
                    <span className="text-gris-oscuro">{f.email}</span>
                    {f.numero && <span className="ml-2 text-gris-oscuro">· Nº {f.numero}</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={f.rol}
                      disabled={pendiente || soyYo}
                      title={soyYo ? "No puedes cambiar tu propio rol" : undefined}
                      onChange={(e) => {
                        const r = e.target.value as Rol;
                        if (confirm(`¿Cambiar el rol de ${f.email} a ${ROLES[r]}?`)) cambiar(() => asignarRol(f.email, r));
                      }}
                      className={CAMPO}
                      aria-label={`Rol de ${f.email}`}
                    >
                      {Object.entries(ROLES).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    <select value={f.estado} disabled={pendiente} onChange={(e) => cambiar(() => actualizarUsuario(f.id, "estado", e.target.value))} className={CAMPO} aria-label={`Estado de ${f.email}`}>
                      {Object.entries(ESTADOS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    <select value={f.nivel} disabled={pendiente} onChange={(e) => cambiar(() => actualizarUsuario(f.id, "nivel", e.target.value))} className={CAMPO} aria-label={`Nivel de ${f.email}`}>
                      {Object.entries(NIVELES).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      defaultValue={f.et}
                      disabled={pendiente}
                      onBlur={(e) => {
                        const n = Number(e.target.value);
                        if (n !== f.et) cambiar(() => cambiarEuropeTours(f.id, n));
                      }}
                      className={`${CAMPO} w-20`}
                      aria-label={`Europe Tour previos de ${f.email}`}
                    />
                  </td>
                  <td className="py-3 pr-5 whitespace-nowrap text-gris-oscuro">{new Date(f.alta).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="border-t border-linea px-5 py-3 text-[13px] text-gris-oscuro">
        {visibles.length} de {filas.length} usuarios
        {filas.length === 0 && " · Aún no hay nadie con cuenta: se crean al entrar por primera vez en el panel o, más adelante, en la app."}
      </div>
    </section>
  );
}
