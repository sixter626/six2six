"use client";

import { useState, useTransition } from "react";
import { asignarRol, type Rol } from "./acciones";

type Fila = { email: string; rol: "admin" | "editor"; propietario: boolean; nombre: string; haEntrado: boolean };

const CAMPO = "h-9 border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
export const NOMBRE_ROL: Record<Rol, string> = { admin: "Administrador", editor: "Editor", miembro: "Sin acceso al panel" };

// Equipo del panel: lista "equipo" de Supabase. Añadir, cambiar papel o quitar.
export function Equipo({ filas, yo }: { filas: Fila[]; yo: string }) {
  const [email, setEmail] = useState("");
  const [rol, setRol] = useState<"admin" | "editor">("editor");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [pendiente, empezar] = useTransition();

  const hacer = (e: string, r: Rol, aviso: string) =>
    empezar(async () => {
      setError("");
      setOk("");
      const res = await asignarRol(e, r);
      if (res.error) setError(res.error);
      else setOk(aviso);
    });

  return (
    <section className="tarjeta flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="tarjeta-titulo">Equipo del panel</h2>
        <p className="text-[13px] text-gris-oscuro">
          Los administradores lo gestionan todo, incluidos los usuarios. Los editores pueden editar eventos, News, Home y sponsors. Quien esté en la lista entra en
          /admin/acceso con su email y recibe el papel automáticamente.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-linea text-xs font-bold tracking-widest text-gris-oscuro uppercase">
              <th className="py-2 pr-4">Persona</th>
              <th className="py-2 pr-4">Papel</th>
              <th className="py-2 pr-4">Acceso</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => {
              const soyYo = f.email.toLowerCase() === yo.toLowerCase();
              return (
                <tr key={f.email} className="border-b border-linea last:border-0">
                  <td className="py-3 pr-4">
                    <span className="block font-semibold">{f.nombre || f.email}</span>
                    {f.nombre && <span className="text-gris-oscuro">{f.email}</span>}
                    {soyYo && <span className="ml-2 rounded-full bg-superficie px-2 py-0.5 text-[11px] text-gris-oscuro">Tú</span>}
                    {f.propietario && <span className="ml-2 rounded-full bg-superficie px-2 py-0.5 text-[11px] text-gris-oscuro">Propietario</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={f.rol}
                      disabled={pendiente || f.propietario}
                      onChange={(e) => hacer(f.email, e.target.value as Rol, `${f.email} ahora es ${NOMBRE_ROL[e.target.value as Rol].toLowerCase()}.`)}
                      className={CAMPO}
                      aria-label={`Papel de ${f.email}`}
                    >
                      <option value="admin">Administrador</option>
                      <option value="editor">Editor</option>
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    {f.haEntrado ? (
                      <span className="rounded-full bg-verde px-3 py-1 text-xs font-bold text-blanco">Ha entrado</span>
                    ) : (
                      <span className="rounded-full bg-superficie px-3 py-1 text-xs font-bold text-gris-oscuro">Aún no ha entrado</span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    {!f.propietario && (
                      <button
                        type="button"
                        disabled={pendiente}
                        onClick={() => {
                          if (confirm(`¿Quitar a ${f.email} del panel? Su cuenta de la web y la app se mantiene.`)) hacer(f.email, "miembro", `${f.email} ya no tiene acceso al panel.`);
                        }}
                        className="cursor-pointer text-[13px] font-semibold text-gris-oscuro underline hover:text-red-700 disabled:opacity-40"
                      >
                        Quitar del panel
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <form
        className="flex flex-wrap items-end gap-3 border-t border-linea pt-5"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (!email.trim()) return;
          hacer(email.trim(), rol, `${email.trim()} añadido como ${NOMBRE_ROL[rol].toLowerCase()}. Ya puede entrar en /admin/acceso.`);
          setEmail("");
        }}
      >
        <label className="flex min-w-[260px] flex-1 flex-col gap-1.5 text-[13px] font-semibold">
          Añadir al equipo
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@empresa.com" className={`${CAMPO} w-full`} />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
          Papel
          <select value={rol} onChange={(e) => setRol(e.target.value as "admin" | "editor")} className={CAMPO}>
            <option value="editor">Editor</option>
            <option value="admin">Administrador</option>
          </select>
        </label>
        <button type="submit" disabled={pendiente} className="h-9 cursor-pointer rounded-full bg-verde px-5 text-[13px] font-bold text-blanco disabled:opacity-50">
          {pendiente ? "Guardando…" : "Añadir"}
        </button>
      </form>
      {error && <p role="alert" className="text-[13px] text-red-700">{error}</p>}
      {ok && <p role="status" className="text-[13px] text-verde-texto">{ok}</p>}
    </section>
  );
}
