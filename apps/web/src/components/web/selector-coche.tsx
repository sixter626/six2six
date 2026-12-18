"use client";

import { useEffect, useMemo, useState } from "react";

// Marca → modelo → año, como en los portales de coches. El catálogo (marcas y modelos de turismos)
// está en /datos/coches.json: lo genera tools/coches.py a partir de @meterapp/vehicle-db (CC BY 4.0).
// La app puede leer el mismo archivo.
const OTRA = "__otra__";
const ANIOS = Array.from({ length: 2027 - 1960 + 1 }, (_, i) => 2027 - i);

export function SelectorCoche({
  campo,
  inicial,
  columnas = "md:grid-cols-3",
  etiqueta = "flex flex-col gap-2 text-sm font-semibold",
}: {
  campo: string;
  inicial?: { marca?: string | null; modelo?: string | null; anio?: number | null };
  columnas?: string;
  etiqueta?: string;
}) {
  const [catalogo, setCatalogo] = useState<Record<string, string[]> | null>(null);
  const [marca, setMarca] = useState(inicial?.marca ?? "");
  const [modelo, setModelo] = useState(inicial?.modelo ?? "");

  useEffect(() => {
    fetch("/datos/coches.json")
      .then((r) => r.json())
      .then(setCatalogo)
      .catch(() => setCatalogo({}));
  }, []);

  const marcas = useMemo(() => Object.keys(catalogo ?? {}).sort((a, b) => a.localeCompare(b, "es")), [catalogo]);
  const modelos = marca && marca !== OTRA ? (catalogo?.[marca] ?? []) : [];
  const marcaLibre = marca === OTRA;
  const modeloLibre = marcaLibre || modelo === OTRA;
  const etiq = etiqueta;

  return (
    <div className={`grid gap-5 ${columnas}`}>
      <label className={etiq}>
        Marca
        <select
          name={marcaLibre ? undefined : "marca"}
          required
          value={marca}
          onChange={(e) => {
            setMarca(e.target.value);
            setModelo("");
          }}
          className={campo}
        >
          <option value="" disabled>
            {catalogo ? "Elige la marca" : "Cargando marcas…"}
          </option>
          {marca && marca !== OTRA && catalogo && !marcas.includes(marca) && <option value={marca}>{marca}</option>}
          {marcas.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
          <option value={OTRA}>Otra marca…</option>
        </select>
        {marcaLibre && <input name="marca" required placeholder="Escribe la marca" className={campo} autoFocus />}
      </label>

      <label className={etiq}>
        Modelo
        {marcaLibre ? (
          <input name="modelo" required placeholder="Escribe el modelo" className={campo} />
        ) : (
          <>
            <select
              name={modeloLibre ? undefined : "modelo"}
              required
              disabled={!marca}
              value={modelo}
              onChange={(e) => setModelo(e.target.value)}
              className={`${campo} disabled:opacity-50`}
            >
              <option value="" disabled>
                {marca ? "Elige el modelo" : "Primero elige la marca"}
              </option>
              {modelo && modelo !== OTRA && !modelos.includes(modelo) && <option value={modelo}>{modelo}</option>}
              {modelos.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              <option value={OTRA}>Otro modelo…</option>
            </select>
            {modeloLibre && <input name="modelo" required placeholder="Escribe el modelo" className={campo} autoFocus />}
          </>
        )}
      </label>

      <label className={etiq}>
        Año
        <select name="anio" defaultValue={inicial?.anio ? String(inicial.anio) : ""} className={campo}>
          <option value="">Elige el año</option>
          {ANIOS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
