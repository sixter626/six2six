"use client";

import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

// Editor genérico de listas ordenadas (cifras, etapas, hoteles, vídeos…).
// Misma mecánica que Highlights: arrastrar desde el asa, flechas ↑ ↓ y Quitar.
// Se envía al guardar en un campo oculto con la lista en JSON.

export type Campo = {
  clave: string;
  etiqueta: string;
  tipo?: "texto" | "numero" | "area" | "media" | "si-no";
  placeholder?: string;
  ancho?: string; // clase de ancho en escritorio (p. ej. "md:w-24")
  mayusculas?: boolean;
};

type Fila = Record<string, string>;

const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const AREA = "w-full border border-linea bg-blanco px-3 py-2 text-[13px] outline-none focus:border-negro";
const BOTON = "h-8 cursor-pointer rounded-full border border-linea px-3 text-[13px] font-semibold disabled:cursor-default disabled:opacity-30";

export function EditorLista({
  nombre,
  campos,
  iniciales,
  carpeta,
  textoAnadir,
  vacio,
  proporcion = "4 / 3",
}: {
  nombre: string;
  campos: Campo[];
  iniciales: Fila[];
  carpeta: string;
  textoAnadir: string;
  vacio: string;
  proporcion?: string;
}) {
  const nueva = () => Object.fromEntries(campos.map((c) => [c.clave, ""]));
  const [lista, setLista] = useState<Fila[]>(iniciales);
  const [subiendo, setSubiendo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [arrastrando, setArrastrando] = useState<number | null>(null);
  const [sobre, setSobre] = useState<number | null>(null);
  const [agarre, setAgarre] = useState<number | null>(null);

  const obligatorio = campos.find((c) => c.tipo !== "media" && c.tipo !== "si-no")?.clave;
  const cambiar = (i: number, clave: string, valor: string) => setLista((l) => l.map((f, j) => (j === i ? { ...f, [clave]: valor } : f)));
  const mover = (i: number, d: number) =>
    setLista((l) => {
      const n = [...l];
      [n[i], n[i + d]] = [n[i + d], n[i]];
      return n;
    });
  const soltar = (destino: number) => {
    if (arrastrando !== null && arrastrando !== destino)
      setLista((l) => {
        const n = [...l];
        const [f] = n.splice(arrastrando, 1);
        n.splice(destino, 0, f);
        return n;
      });
    setArrastrando(null);
    setSobre(null);
  };

  async function subir(i: number, clave: string, e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setSubiendo(`${i}-${clave}`);
    setError("");
    const ext = archivo.name.split(".").pop()?.toLowerCase() || "jpg";
    const ruta = `${carpeta}/${nombre}/${crypto.randomUUID()}.${ext}`;
    const supabase = crearClienteNavegador();
    const { error: err } = await supabase.storage.from("media").upload(ruta, archivo, { cacheControl: "31536000" });
    if (err) setError(err.message);
    else cambiar(i, clave, supabase.storage.from("media").getPublicUrl(ruta).data.publicUrl);
    setSubiendo(null);
  }

  const validas = lista.filter((f) => (obligatorio ? (f[obligatorio] ?? "").trim() : true));

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={nombre} value={JSON.stringify(validas)} />
      {lista.length === 0 && <p className="text-[13px] text-gris-oscuro">{vacio}</p>}
      {lista.map((f, i) => (
        <div
          key={i}
          draggable={agarre === i}
          onDragStart={(e) => {
            setArrastrando(i);
            e.dataTransfer.effectAllowed = "move";
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (sobre !== i) setSobre(i);
          }}
          onDrop={(e) => {
            e.preventDefault();
            soltar(i);
          }}
          onDragEnd={() => {
            setArrastrando(null);
            setSobre(null);
            setAgarre(null);
          }}
          className={`flex flex-wrap items-start gap-3 rounded-[5px] border-b border-linea p-2 pb-3 last:border-0 ${arrastrando === i ? "opacity-40" : ""} ${
            sobre === i && arrastrando !== null && arrastrando !== i ? "bg-superficie outline-2 outline-dashed outline-negro/30" : ""
          }`}
        >
          <span
            aria-hidden="true"
            title="Arrastra para cambiar el orden"
            onMouseDown={() => setAgarre(i)}
            onMouseUp={() => setAgarre(null)}
            className="flex w-5 cursor-grab justify-center pt-7 text-gris-oscuro active:cursor-grabbing"
          >
            <svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor">
              <circle cx="4" cy="4" r="1.6" /><circle cx="10" cy="4" r="1.6" />
              <circle cx="4" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" />
              <circle cx="4" cy="16" r="1.6" /><circle cx="10" cy="16" r="1.6" />
            </svg>
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap gap-3">
            {campos.map((c) =>
              c.tipo === "media" ? (
                <div key={c.clave} className="flex w-28 flex-col gap-1.5 text-[13px] font-semibold">
                  {c.etiqueta}
                  <div className="relative w-28 overflow-hidden rounded-[5px] bg-superficie" style={{ aspectRatio: proporcion }}>
                    {f[c.clave] && /\.(mp4|webm|mov)$/i.test(f[c.clave]) ? (
                      <video src={f[c.clave]} muted className="h-full w-full object-cover" />
                    ) : f[c.clave] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={f[c.clave]} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center text-[12px] font-normal text-gris-oscuro">Sin archivo</span>
                    )}
                  </div>
                  <label className="cursor-pointer self-start rounded-full border border-negro px-3 py-1 text-[12px] font-bold">
                    {subiendo === `${i}-${c.clave}` ? "Subiendo…" : f[c.clave] ? "Cambiar" : "Subir"}
                    <input type="file" accept="image/*,video/mp4,video/webm" onChange={(e) => subir(i, c.clave, e)} disabled={subiendo !== null} className="sr-only" />
                  </label>
                </div>
              ) : c.tipo === "si-no" ? (
                <label key={c.clave} className={`flex items-center gap-2 pt-6 text-[13px] font-semibold ${c.ancho ?? ""}`}>
                  <input type="checkbox" checked={f[c.clave] === "si"} onChange={(e) => cambiar(i, c.clave, e.target.checked ? "si" : "")} className="h-4 w-4 accent-[#00904F]" />
                  {c.etiqueta}
                </label>
              ) : (
                <label key={c.clave} className={`flex w-full flex-col gap-1.5 text-[13px] font-semibold ${c.ancho ?? "md:flex-1"} ${c.tipo === "area" ? "md:min-w-full" : "md:min-w-[120px]"}`}>
                  {c.etiqueta}
                  {c.tipo === "area" ? (
                    <textarea rows={2} value={f[c.clave] ?? ""} onChange={(e) => cambiar(i, c.clave, e.target.value)} placeholder={c.placeholder} className={AREA} />
                  ) : (
                    <input
                      type={c.tipo === "numero" ? "number" : "text"}
                      value={f[c.clave] ?? ""}
                      onChange={(e) => cambiar(i, c.clave, c.mayusculas ? e.target.value.toUpperCase() : e.target.value)}
                      placeholder={c.placeholder}
                      className={CAMPO}
                    />
                  )}
                </label>
              ),
            )}
          </div>
          <div className="flex gap-1.5 pt-6">
            <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} className={BOTON} aria-label="Subir en el orden">
              ↑
            </button>
            <button type="button" onClick={() => mover(i, 1)} disabled={i === lista.length - 1} className={BOTON} aria-label="Bajar en el orden">
              ↓
            </button>
            <button type="button" onClick={() => setLista((l) => l.filter((_, j) => j !== i))} className={`${BOTON} text-gris-oscuro hover:border-red-700 hover:text-red-700`}>
              Quitar
            </button>
          </div>
        </div>
      ))}
      {error && <p role="alert" className="text-[13px] text-red-700">No se pudo subir el archivo: {error}</p>}
      <button type="button" onClick={() => setLista((l) => [...l, nueva()])} className="h-9 self-start cursor-pointer rounded-full border border-negro px-4 text-[13px] font-bold">
        {textoAnadir}
      </button>
    </div>
  );
}
