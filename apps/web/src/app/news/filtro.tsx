"use client";

import { useState, type ReactNode } from "react";

export function FiltroNews({ categorias, tarjetas }: { categorias: [string, string][]; tarjetas: { cat: string; nodo: ReactNode }[] }) {
  const [cat, setCat] = useState("todas");
  const visibles = tarjetas.filter((t) => cat === "todas" || t.cat === cat);
  return (
    <div className="flex flex-col gap-10">
      <div role="group" aria-label="Filtrar noticias" className="flex flex-wrap gap-2">
        {[["todas", "Todas"], ...categorias].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={cat === id}
            onClick={() => setCat(id)}
            className={`h-10 rounded-full border px-5 text-sm font-semibold ${cat === id ? "border-blanco bg-blanco text-negro" : "border-white/25"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{visibles.map((t) => t.nodo)}</div>
    </div>
  );
}
