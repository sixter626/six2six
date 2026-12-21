"use client";

import { useEffect, useMemo, useState } from "react";

// Marca → modelo → año, como en los portales de coches. El catálogo (marcas y modelos de turismos)
// está en /datos/coches.json: lo genera tools/coches.py a partir de @meterapp/vehicle-db (CC BY 4.0).
// La app puede leer el mismo archivo. En las marcas deportivas y de lujo (tools/coches_premium.py) los
// modelos vienen por grupos de generación: { g: "911 · 992 (2019–2024)", m: ["911 GT3 RS (992)", …] }.
const OTRA = "__otra__";

type Grupo = { g: string; m: string[] };
type Catalogo = Record<string, (string | Grupo)[]>;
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
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null);
  const [marca, setMarca] = useState(inicial?.marca ?? "");
  const [modelo, setModelo] = useState(inicial?.modelo ?? "");

  useEffect(() => {
    fetch("/datos/coches.json")
      .then((r) => r.json())
      .then(setCatalogo)
      .catch(() => setCatalogo({}));
  }, []);

  const marcas = useMemo(() => Object.keys(catalogo ?? {}).sort((a, b) => a.localeCompare(b, "es")), [catalogo]);
  const lista = marca && marca !== OTRA ? (catalogo?.[marca] ?? []) : [];
  const sueltos = lista.filter((x): x is string => typeof x === "string");
  const grupos = lista.filter((x): x is Grupo => typeof x !== "string");
  const modelos = [...sueltos, ...grupos.flatMap((g) => g.m)];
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
              {sueltos.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              {grupos.map((g) => (
                <optgroup key={g.g} label={g.g}>
                  {g.m.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </optgroup>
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
