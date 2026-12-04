"use client";

import { useState } from "react";
import { importarLote } from "./acciones";

export function Importador() {
  const [estado, setEstado] = useState<"parado" | "importando" | "hecho" | "error">("parado");
  const [hechos, setHechos] = useState(0);
  const [total, setTotal] = useState<number | null>(null);
  const [errores, setErrores] = useState<string[]>([]);

  async function empezar() {
    setEstado("importando");
    setErrores([]);
    let offset = 0;
    for (let i = 0; i < 200; i++) {
      const r = await importarLote(offset);
      if (r.total) setTotal(r.total);
      setErrores((x) => [...x, ...r.errores]);
      if (!r.ok) {
        setEstado("error");
        return;
      }
      offset = r.siguiente;
      setHechos(offset);
      if (r.fin) break;
    }
    setEstado("hecho");
  }

  return (
    <div className="tarjeta flex flex-col gap-4">
      <button
        type="button"
        onClick={empezar}
        disabled={estado === "importando"}
        className="self-start rounded-full bg-negro px-5 py-2 font-bold text-blanco disabled:opacity-60"
      >
        {estado === "importando" ? "Importando…" : estado === "hecho" ? "Volver a importar" : "Importar artículos de Wix"}
      </button>
      {estado !== "parado" && (
        <p role="status" className="font-semibold">
          {hechos}
          {total ? ` de ${total}` : ""} artículos procesados{estado === "hecho" ? " · terminado" : ""}
        </p>
      )}
      {errores.length > 0 && (
        <ul className="flex max-h-60 flex-col gap-1 overflow-auto border border-linea p-4 text-[13px] text-red-700">
          {errores.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
