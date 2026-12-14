"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export type FilaEvento = {
  id: string;
  titulo: string;
  serie: string | null;
  tipo: string;
  fecha_inicio: string;
  fecha_fin: string | null;
  fecha: string; // ya formateada
  anio: string;
  plazas: number | null;
  publicado: boolean;
  ejemplo: boolean;
};

const TIPOS: Record<string, string> = { ruta: "Ruta", tour: "Tour", trackday: "Trackday", gala: "Gala", otro: "Otro" };

type Columna = "titulo" | "serie" | "tipo" | "fecha" | "plazas" | "estado";
type Rapido = "todos" | "proximos" | "pasados" | "publicados" | "borradores";

const RAPIDOS: [Rapido, string][] = [
  ["todos", "Todos"],
  ["proximos", "Próximos"],
  ["pasados", "Pasados"],
  ["publicados", "Publicados"],
  ["borradores", "Borradores"],
];

const CAMPO = "h-8 w-full rounded-[5px] border border-linea bg-blanco px-2 text-[13px] font-normal tracking-normal normal-case text-negro";

export function TablaEventos({ filas, ahora }: { filas: FilaEvento[]; ahora: number }) {
  const [rapido, setRapido] = useState<Rapido>("todos");
  const [orden, setOrden] = useState<{ col: Columna; asc: boolean }>({ col: "fecha", asc: false });
  const [fTitulo, setFTitulo] = useState("");
  const [fTipo, setFTipo] = useState("");
  const [fSerie, setFSerie] = useState("");
  const [fAnio, setFAnio] = useState("");
  const [fPlazas, setFPlazas] = useState("");
  const [fEstado, setFEstado] = useState("");

  const esPasado = (f: FilaEvento) => new Date(f.fecha_fin ?? f.fecha_inicio).getTime() < ahora;
  const pasaRapido = (f: FilaEvento, r: Rapido) =>
    r === "todos" ||
    (r === "proximos" && !esPasado(f)) ||
    (r === "pasados" && esPasado(f)) ||
    (r === "publicados" && f.publicado) ||
    (r === "borradores" && !f.publicado);

  const anios = useMemo(() => [...new Set(filas.map((f) => f.anio))].sort((a, b) => b.localeCompare(a)), [filas]);
  const tipos = useMemo(() => [...new Set(filas.map((f) => f.tipo))], [filas]);
  const series = useMemo(() => [...new Set(filas.map((f) => f.serie).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "es")), [filas]);

  const visibles = useMemo(() => {
    const q = fTitulo.trim().toLowerCase();
    const lista = filas.filter(
      (f) =>
        pasaRapido(f, rapido) &&
        (!q || f.titulo.toLowerCase().includes(q)) &&
        (!fSerie || (fSerie === "-" ? !f.serie : f.serie === fSerie)) &&
        (!fTipo || f.tipo === fTipo) &&
        (!fAnio || f.anio === fAnio) &&
        (!fPlazas || (fPlazas === "con" ? f.plazas != null : f.plazas == null)) &&
        (!fEstado || (fEstado === "publicado" ? f.publicado : !f.publicado)),
    );
    const valor = (f: FilaEvento): string | number => {
      switch (orden.col) {
        case "titulo":
          return f.titulo.toLowerCase();
        case "serie":
          return f.serie ?? "\uffff";
        case "tipo":
          return TIPOS[f.tipo] ?? f.tipo;
        case "fecha":
          return new Date(f.fecha_inicio).getTime();
        case "plazas":
          return f.plazas ?? -1;
        case "estado":
          return f.publicado ? 1 : 0;
      }
    };
    return lista.sort((a, b) => {
      const va = valor(a), vb = valor(b);
      const r = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), "es");
      return orden.asc ? r : -r;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filas, rapido, orden, fTitulo, fSerie, fTipo, fAnio, fPlazas, fEstado]);

  const hayFiltros = fTitulo || fSerie || fTipo || fAnio || fPlazas || fEstado;
  const limpiar = () => {
    setFTitulo("");
    setFSerie("");
    setFTipo("");
    setFAnio("");
    setFPlazas("");
    setFEstado("");
  };

  const Cabecera = ({ col, children, className = "" }: { col: Columna; children: string; className?: string }) => {
    const activa = orden.col === col;
    return (
      <th className={`py-3 pr-4 ${className}`} aria-sort={activa ? (orden.asc ? "ascending" : "descending") : "none"}>
        <button
          type="button"
          onClick={() => setOrden((o) => (o.col === col ? { col, asc: !o.asc } : { col, asc: col !== "fecha" }))}
          className={`inline-flex cursor-pointer items-center gap-1 uppercase hover:text-negro ${activa ? "text-negro" : ""}`}
        >
          {children}
          <span aria-hidden="true" className={activa ? "" : "opacity-30"}>
            {activa ? (orden.asc ? "↑" : "↓") : "↕"}
          </span>
        </button>
      </th>
    );
  };

  return (
    <div className="tarjeta flex flex-col overflow-hidden !p-0">
      {/* Filtros rápidos */}
      <div role="group" aria-label="Filtros rápidos" className="flex flex-wrap gap-1 border-b border-linea px-4 py-3">
        {RAPIDOS.map(([id, label]) => {
          const n = filas.filter((f) => pasaRapido(f, id)).length;
          const activo = rapido === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={activo}
              onClick={() => setRapido(id)}
              className={`h-8 cursor-pointer rounded-[5px] px-3 text-[13px] font-semibold ${activo ? "bg-superficie text-negro" : "text-gris-oscuro hover:bg-superficie/60"}`}
            >
              {label} <span className="font-normal text-gris-oscuro">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-linea bg-superficie text-xs font-bold tracking-widest text-gris-oscuro">
              <Cabecera col="titulo" className="pl-5">Evento</Cabecera>
              <Cabecera col="serie">Serie</Cabecera>
              <Cabecera col="tipo">Tipo</Cabecera>
              <Cabecera col="fecha">Fecha</Cabecera>
              <Cabecera col="plazas">Plazas</Cabecera>
              <Cabecera col="estado" className="pr-5">Estado</Cabecera>
            </tr>
            {/* Filtro por columna */}
            <tr className="border-b border-linea">
              <th className="py-2 pl-5 pr-4">
                <input value={fTitulo} onChange={(e) => setFTitulo(e.target.value)} placeholder="Buscar evento" aria-label="Filtrar por evento" className={CAMPO} />
              </th>
              <th className="py-2 pr-4">
                <select value={fSerie} onChange={(e) => setFSerie(e.target.value)} aria-label="Filtrar por serie" className={CAMPO}>
                  <option value="">Todas</option>
                  <option value="-">Sin serie</option>
                  {series.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </th>
              <th className="py-2 pr-4">
                <select value={fTipo} onChange={(e) => setFTipo(e.target.value)} aria-label="Filtrar por tipo" className={CAMPO}>
                  <option value="">Todos</option>
                  {tipos.map((t) => (
                    <option key={t} value={t}>
                      {TIPOS[t] ?? t}
                    </option>
                  ))}
                </select>
              </th>
              <th className="py-2 pr-4">
                <select value={fAnio} onChange={(e) => setFAnio(e.target.value)} aria-label="Filtrar por año" className={CAMPO}>
                  <option value="">Todos los años</option>
                  {anios.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </th>
              <th className="py-2 pr-4">
                <select value={fPlazas} onChange={(e) => setFPlazas(e.target.value)} aria-label="Filtrar por plazas" className={CAMPO}>
                  <option value="">Todas</option>
                  <option value="con">Con plazas</option>
                  <option value="sin">Sin plazas</option>
                </select>
              </th>
              <th className="py-2 pr-5">
                <select value={fEstado} onChange={(e) => setFEstado(e.target.value)} aria-label="Filtrar por estado" className={CAMPO}>
                  <option value="">Todos</option>
                  <option value="publicado">Publicado</option>
                  <option value="borrador">Borrador</option>
                </select>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((e) => (
              <tr key={e.id} className="border-b border-linea last:border-0 hover:bg-superficie/60">
                <td className="py-3 pl-5 pr-4">
                  <Link href={`/admin/eventos/${e.id}`} className="font-semibold hover:underline">
                    {e.titulo}
                  </Link>
                </td>
                <td className="py-3 pr-4 text-gris-oscuro">{e.serie ?? "—"}</td>
                <td className="py-3 pr-4">{TIPOS[e.tipo] ?? e.tipo}</td>
                <td className="py-3 pr-4 whitespace-nowrap">{e.fecha}</td>
                <td className="py-3 pr-4">{e.plazas ?? "—"}</td>
                <td className="py-3 pr-5 whitespace-nowrap">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${e.publicado ? "bg-verde text-blanco" : "bg-superficie text-gris-oscuro"}`}>
                    {e.publicado ? "Publicado" : "Borrador"}
                  </span>
                  {e.ejemplo && <span className="ml-2 rounded-full border border-linea px-3 py-1 text-xs font-bold text-gris-oscuro">Ejemplo</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-linea px-5 py-3 text-[13px] text-gris-oscuro">
        <span>
          {visibles.length} de {filas.length} eventos
        </span>
        {hayFiltros && (
          <button type="button" onClick={limpiar} className="cursor-pointer font-semibold text-negro underline">
            Quitar filtros
          </button>
        )}
      </div>
      {visibles.length === 0 && <p className="px-5 pb-5 text-[13px] text-gris-oscuro">Ningún evento cumple estos filtros.</p>}
    </div>
  );
}
