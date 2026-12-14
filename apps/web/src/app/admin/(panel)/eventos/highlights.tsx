"use client";

import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

export type Highlight = { etiqueta: string; titulo: string; foto_url: string };

const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const BOTON = "h-8 cursor-pointer rounded-full border border-linea px-3 text-[13px] font-semibold disabled:cursor-default disabled:opacity-30";

// Editor de highlights: foto 3:4 + etiqueta + título, en el orden en que salen en la ficha.
// Se envían al guardar en un campo oculto "highlights" (JSON).
export function EditorHighlights({ iniciales, carpeta }: { iniciales: Highlight[]; carpeta: string }) {
  const [lista, setLista] = useState<Highlight[]>(iniciales);
  const [subiendo, setSubiendo] = useState<number | null>(null);
  const [error, setError] = useState("");
  // Arrastrar y soltar para reordenar
  const [arrastrando, setArrastrando] = useState<number | null>(null);
  const [sobre, setSobre] = useState<number | null>(null);
  const [agarre, setAgarre] = useState<number | null>(null); // solo se arrastra desde el asa
  const soltar = (destino: number) => {
    if (arrastrando !== null && arrastrando !== destino)
      setLista((l) => {
        const n = [...l];
        const [h] = n.splice(arrastrando, 1);
        n.splice(destino, 0, h);
        return n;
      });
    setArrastrando(null);
    setSobre(null);
  };

  const cambiar = (i: number, campo: keyof Highlight, valor: string) =>
    setLista((l) => l.map((h, j) => (j === i ? { ...h, [campo]: valor } : h)));
  const mover = (i: number, d: number) =>
    setLista((l) => {
      const n = [...l];
      [n[i], n[i + d]] = [n[i + d], n[i]];
      return n;
    });

  async function subir(i: number, e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setSubiendo(i);
    setError("");
    const ext = archivo.name.split(".").pop()?.toLowerCase() || "jpg";
    const ruta = `${carpeta}/highlights/${crypto.randomUUID()}.${ext}`;
    const supabase = crearClienteNavegador();
    const { error: err } = await supabase.storage.from("media").upload(ruta, archivo, { cacheControl: "31536000" });
    if (err) setError(err.message);
    else cambiar(i, "foto_url", supabase.storage.from("media").getPublicUrl(ruta).data.publicUrl);
    setSubiendo(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <input type="hidden" name="highlights" value={JSON.stringify(lista.filter((h) => h.titulo.trim() || h.foto_url))} />
      {lista.length === 0 && <p className="text-[13px] text-gris-oscuro">Todavía no hay highlights. Si no añades ninguno, el bloque no sale en la ficha.</p>}
      {lista.map((h, i) => (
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
          className={`flex flex-wrap gap-4 rounded-[5px] border-b border-linea p-2 pb-4 last:border-0 ${arrastrando === i ? "opacity-40" : ""} ${
            sobre === i && arrastrando !== null && arrastrando !== i ? "bg-superficie outline-2 outline-dashed outline-negro/30" : ""
          }`}
        >
          <span aria-hidden="true" title="Arrastra para cambiar el orden" onMouseDown={() => setAgarre(i)} onMouseUp={() => setAgarre(null)} className="flex w-5 cursor-grab items-start justify-center pt-1 text-gris-oscuro active:cursor-grabbing">
            <svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor">
              <circle cx="4" cy="4" r="1.6" /><circle cx="10" cy="4" r="1.6" />
              <circle cx="4" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" />
              <circle cx="4" cy="16" r="1.6" /><circle cx="10" cy="16" r="1.6" />
            </svg>
          </span>
          <div className="flex w-24 flex-col gap-2">
            <div className="relative aspect-[3/4] w-24 overflow-hidden rounded-[5px] bg-superficie">
              {h.foto_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={h.foto_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-[12px] text-gris-oscuro">Sin foto</span>
              )}
            </div>
            <label className="cursor-pointer self-start rounded-full border border-negro px-3 py-1 text-[12px] font-bold">
              {subiendo === i ? "Subiendo…" : h.foto_url ? "Cambiar" : "Subir foto"}
              <input type="file" accept="image/*" onChange={(e) => subir(i, e)} disabled={subiendo !== null} className="sr-only" />
            </label>
          </div>
          <div className="flex min-w-[220px] flex-1 flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
              Etiqueta
              <input value={h.etiqueta} onChange={(e) => cambiar(i, "etiqueta", e.target.value.toUpperCase())} placeholder="CARRETERA, BODEGA, PAISAJE…" className={CAMPO} />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
              Título
              <input value={h.titulo} onChange={(e) => cambiar(i, "titulo", e.target.value)} placeholder="Tramo de curvas por el puerto de…" className={CAMPO} />
            </label>
            <div className="flex flex-wrap gap-2">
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
        </div>
      ))}
      {error && <p role="alert" className="text-[13px] text-red-700">No se pudo subir la foto: {error}</p>}
      <button type="button" onClick={() => setLista((l) => [...l, { etiqueta: "", titulo: "", foto_url: "" }])} className="h-9 self-start cursor-pointer rounded-full border border-negro px-4 text-[13px] font-bold">
        Añadir highlight
      </button>
    </div>
  );
}
