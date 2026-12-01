"use client";

import { useState, type ReactNode } from "react";

// Filtro Todos / Rutas / Tours sin recargar la página.
export function FiltroEventos({
  inicial,
  paneles,
}: {
  inicial: string;
  paneles: Record<string, ReactNode>;
}) {
  const [tipo, setTipo] = useState(inicial in paneles ? inicial : "todos");
  const opciones = [
    ["todos", "Todos"],
    ["ruta", "Rutas"],
    ["tour", "Tours"],
  ];
  return (
    <div className="flex flex-col gap-8">
      <div role="group" aria-label="Filtrar eventos" className="flex gap-2">
        {opciones.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tipo === id}
            onClick={() => setTipo(id)}
            className={`h-10 rounded-full border px-5 text-sm font-semibold ${tipo === id ? "border-negro bg-negro text-blanco" : "border-linea"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {paneles[tipo]}
    </div>
  );
}
