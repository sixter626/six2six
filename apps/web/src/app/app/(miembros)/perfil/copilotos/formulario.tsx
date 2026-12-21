"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { borrarCopiloto, guardarCopiloto } from "../acciones";
import { BOTON_BLANCO, CAMPO, ROTULO } from "@/components/app/estilos";

export type Copiloto = { id: string; nombre: string; apellidos: string | null; email: string | null; telefono: string | null };

const iniciales = (c: Copiloto) => ((c.nombre[0] ?? "") + (c.apellidos?.[0] ?? "")).toUpperCase();

function Formulario({ c, alTerminar }: { c?: Copiloto; alTerminar: () => void }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pendiente, empezar] = useTransition();
  return (
    <form
      action={(d) =>
        empezar(async () => {
          const r = await guardarCopiloto(d);
          if (r.error) return setError(r.error);
          alTerminar();
          router.refresh();
        })
      }
      className="flex flex-col gap-3"
    >
      {c && <input type="hidden" name="id" value={c.id} />}
      <label className={ROTULO}>
        Nombre
        <input name="nombre" required defaultValue={c?.nombre} autoComplete="off" className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Apellidos
        <input name="apellidos" defaultValue={c?.apellidos ?? ""} autoComplete="off" className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Email
        <input name="email" type="email" defaultValue={c?.email ?? ""} placeholder="email@ejemplo.com" autoComplete="off" className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Teléfono
        <input name="telefono" type="tel" defaultValue={c?.telefono ?? ""} placeholder="+34" autoComplete="off" className={CAMPO} />
      </label>
      {error && <p role="alert" className="m-0 text-[13px] text-[#FF8A80]">{error}</p>}
      <button disabled={pendiente} className={BOTON_BLANCO}>
        {pendiente ? "Guardando…" : c ? "Guardar cambios" : "Guardar copiloto"}
      </button>
      {c && (
        <button
          type="button"
          disabled={pendiente}
          onClick={() =>
            empezar(async () => {
              const r = await borrarCopiloto(c.id);
              if (r.error) return setError(r.error);
              alTerminar();
              router.refresh();
            })
          }
          className="h-11 text-[13px] font-semibold text-[#FF8A80]"
        >
          Quitar copiloto
        </button>
      )}
    </form>
  );
}

export function Copilotos({ lista }: { lista: Copiloto[] }) {
  const [editando, setEditando] = useState<string | null>(lista.length ? null : "nuevo");
  return (
    <div className="flex flex-col gap-2.5">
      {lista.map((c) =>
        editando === c.id ? (
          <div key={c.id} className="rounded-[5px] border border-white/[0.12] p-4">
            <Formulario c={c} alTerminar={() => setEditando(null)} />
          </div>
        ) : (
          <div key={c.id} className="flex items-center gap-3.5 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#34373B] text-base font-extrabold">{iniciales(c)}</span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[15px] font-semibold">{[c.nombre, c.apellidos].filter(Boolean).join(" ")}</span>
              {c.email && <span className="truncate text-xs text-gris">{c.email}</span>}
              {c.telefono && <span className="text-xs text-gris">{c.telefono}</span>}
            </span>
            <button type="button" onClick={() => setEditando(c.id)} className="h-11 px-1 text-[13px] font-semibold text-gris">
              Editar
            </button>
          </div>
        ),
      )}
      {editando === "nuevo" ? (
        <div className="mt-2 flex flex-col gap-3 rounded-[5px] border border-white/[0.12] p-4">
          <span className="text-[15px] font-bold">Añadir copiloto</span>
          <Formulario alTerminar={() => setEditando(null)} />
        </div>
      ) : (
        <button type="button" onClick={() => setEditando("nuevo")} className="mt-2 h-12 rounded-full border border-white/35 text-[15px] font-semibold">
          + Añadir copiloto
        </button>
      )}
    </div>
  );
}
