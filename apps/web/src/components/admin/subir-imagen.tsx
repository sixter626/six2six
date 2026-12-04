"use client";

import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

// Sube una foto (o vídeo) al almacenamiento "media" y guarda su dirección en un campo oculto.
export function SubirImagen({
  nombre,
  etiqueta,
  valor,
  carpeta,
  proporcion = "3 / 4",
  aceptar = "image/*",
}: {
  nombre: string;
  etiqueta: string;
  valor?: string | null;
  carpeta: string;
  proporcion?: string;
  aceptar?: string;
}) {
  const [url, setUrl] = useState(valor ?? "");
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const esVideo = /\.(mp4|webm|mov)$/i.test(url);

  async function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setSubiendo(true);
    setError("");
    const ext = archivo.name.split(".").pop()?.toLowerCase() || "jpg";
    const ruta = `${carpeta}/${crypto.randomUUID()}.${ext}`;
    const supabase = crearClienteNavegador();
    const { error: err } = await supabase.storage.from("media").upload(ruta, archivo, { cacheControl: "31536000" });
    if (err) {
      setError(err.message);
    } else {
      setUrl(supabase.storage.from("media").getPublicUrl(ruta).data.publicUrl);
    }
    setSubiendo(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold">{etiqueta}</span>
      <input type="hidden" name={nombre} value={url} />
      <div className="relative w-full max-w-60 overflow-hidden bg-superficie" style={{ aspectRatio: proporcion }}>
        {url && !esVideo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-full w-full object-cover" />
        )}
        {url && esVideo && <video src={url} muted loop autoPlay playsInline className="h-full w-full object-cover" />}
        {!url && <span className="absolute inset-0 flex items-center justify-center text-[13px] text-gris-oscuro">Sin archivo</span>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-full border border-negro px-3 py-1.5 text-[13px] font-bold">
          {subiendo ? "Subiendo…" : url ? "Cambiar" : "Subir"}
          <input type="file" accept={aceptar} onChange={elegir} disabled={subiendo} className="sr-only" />
        </label>
        {url && (
          <button type="button" onClick={() => setUrl("")} className="text-[13px] text-gris-oscuro underline">
            Quitar
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-red-700">
          No se pudo subir: {error}
        </p>
      )}
    </div>
  );
}
