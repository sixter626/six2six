"use client";

import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

// Sube un archivo (p. ej. un track GPX) al almacenamiento "media" y guarda su dirección en un campo oculto.
export function SubirArchivo({ nombre, etiqueta, valor, carpeta, aceptar }: { nombre: string; etiqueta: string; valor?: string | null; carpeta: string; aceptar: string }) {
  const [url, setUrl] = useState(valor ?? "");
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");

  async function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setSubiendo(true);
    setError("");
    const ext = archivo.name.split(".").pop()?.toLowerCase() || "gpx";
    const ruta = `${carpeta}/${crypto.randomUUID()}.${ext}`;
    const supabase = crearClienteNavegador();
    const { error: err } = await supabase.storage.from("media").upload(ruta, archivo, { cacheControl: "31536000", contentType: ext === "gpx" ? "application/gpx+xml" : archivo.type || undefined });
    if (err) setError(err.message);
    else setUrl(supabase.storage.from("media").getPublicUrl(ruta).data.publicUrl);
    setSubiendo(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold">{etiqueta}</span>
      <input type="hidden" name={nombre} value={url} />
      <span className="text-[13px] text-gris-oscuro">{url ? <a href={url} target="_blank" rel="noopener" className="underline">{decodeURIComponent(url.split("/").pop() ?? "")}</a> : "Sin archivo"}</span>
      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-full border border-negro px-3 py-1.5 text-[13px] font-bold">
          {subiendo ? "Subiendo…" : url ? "Cambiar" : "Subir"}
          <input type="file" accept={aceptar} onChange={elegir} disabled={subiendo} className="sr-only" />
        </label>
        {url && (
          <button type="button" onClick={() => setUrl("")} className="text-[13px] font-semibold text-gris-oscuro hover:underline">
            Quitar
          </button>
        )}
        {error && <span role="alert" className="text-[13px] text-red-700">{error}</span>}
      </div>
    </div>
  );
}
