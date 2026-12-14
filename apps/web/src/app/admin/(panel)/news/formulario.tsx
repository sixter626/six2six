"use client";

import { useActionState, startTransition } from "react";
import { guardarPost, type EstadoFormulario } from "./acciones";
import { Tarjeta, BARRA_GUARDAR } from "@/components/admin/tarjeta";
import { SubirImagen } from "@/components/admin/subir-imagen";

export type PostFormulario = {
  id?: string;
  titulo?: string;
  slug?: string;
  categoria?: string;
  extracto?: string | null;
  contenido?: string | null;
  portada_url?: string | null;
  video_url?: string | null;
  autor_nombre?: string | null;
  evento_id?: string | null;
  exclusivo?: boolean;
  publicado_en?: string;
};

const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const AREA = "w-full border border-linea bg-blanco px-3 py-2 text-[13px] outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-1.5 text-[13px] font-semibold";

export function FormularioPost({
  post,
  categorias,
  eventos,
}: {
  post: PostFormulario;
  categorias: [string, string][];
  eventos: { id: string; titulo: string; fecha: string }[];
}) {
  const [estado, accion, guardando] = useActionState<EstadoFormulario, FormData>(guardarPost, {});
  const nuevo = !post.id;

  return (
    <form
      // Se envía a mano (sin action=) para que React no reinicie el formulario al guardar:
      // ese reinicio devolvía los desplegables a su primera opción (p. ej. Tipo → Ruta).
      onSubmit={(ev) => {
        ev.preventDefault();
        const datos = new FormData(ev.currentTarget);
        startTransition(() => accion(datos));
      }}
      className="flex max-w-4xl flex-col gap-5">
      {post.id && <input type="hidden" name="id" value={post.id} />}
      <Tarjeta titulo="Artículo">
      <div className="grid gap-4 md:grid-cols-2">
        <label className={`${ETIQ} md:col-span-2`}>
          Título *
          <input name="titulo" required defaultValue={post.titulo} className={CAMPO} />
        </label>
        <label className={ETIQ}>
          Categoría
          <select name="categoria" defaultValue={post.categoria ?? "comunidad"} className={CAMPO}>
            {categorias.map(([id, l]) => (
              <option key={id} value={id}>{l}</option>
            ))}
          </select>
        </label>
        <label className={ETIQ}>
          Evento relacionado
          <select name="evento_id" defaultValue={post.evento_id ?? ""} className={CAMPO}>
            <option value="">Ninguno</option>
            {eventos.map((e) => (
              <option key={e.id} value={e.id}>{e.titulo} · {e.fecha}</option>
            ))}
          </select>
          <span className="font-normal text-gris-oscuro">Si es una crónica, elige su evento: saldrá en la ficha del evento.</span>
        </label>
        <label className={ETIQ}>
          Fecha de publicación
          <input name="publicado_en" type="datetime-local" defaultValue={post.publicado_en} className={CAMPO} />
        </label>
        <label className={ETIQ}>
          Firma
          <input name="autor_nombre" defaultValue={post.autor_nombre ?? "SIX2SIX"} className={CAMPO} />
        </label>
        <label className={`${ETIQ} md:col-span-2`}>
          Extracto
          <textarea name="extracto" rows={2} defaultValue={post.extracto ?? ""} className={AREA} />
        </label>
      </div>
      </Tarjeta>

      <Tarjeta titulo="Portada">
      <SubirImagen nombre="portada_url" etiqueta="Portada" valor={post.portada_url} carpeta="news" proporcion="4 / 3" />
      </Tarjeta>

      <Tarjeta titulo="Texto">
      <label className={ETIQ}>
        Texto del artículo
        <textarea name="contenido" rows={18} defaultValue={post.contenido ?? ""} className={`${AREA} font-mono text-[13px]`} />
        <span className="font-normal text-gris-oscuro">
          Párrafos separados por una línea en blanco. “## ” para un subtítulo, “&gt; ” para una cita, “• ” para una lista, ![](dirección) para una foto y @video dirección para un vídeo.
        </span>
      </label>

      <label className={ETIQ}>
        Vídeo (YouTube o Vimeo)
        <input name="video_url" type="url" defaultValue={post.video_url ?? ""} className={CAMPO} />
      </label>
      </Tarjeta>

      <Tarjeta titulo="Visibilidad">
      <div className="flex flex-wrap gap-8">
        <label className="flex items-center gap-3 font-semibold">
          <input type="checkbox" name="publicado" defaultChecked={nuevo ? false : !!post.publicado_en} className="size-4" />
          Publicado
        </label>
        <label className="flex items-center gap-3 font-semibold">
          <input type="checkbox" name="exclusivo" defaultChecked={post.exclusivo} className="size-4" />
          Solo para Miembros
        </label>
      </div>
      </Tarjeta>

      <div className={BARRA_GUARDAR}>
        <button disabled={guardando} className="rounded-full bg-verde px-5 py-2 font-bold text-blanco disabled:opacity-50">
          {guardando ? "Guardando…" : "Guardar"}
        </button>
        {estado.error && <p role="alert" className="font-semibold text-red-700">{estado.error}</p>}
        {estado.ok && <p role="status" className="font-semibold text-verde-texto">Guardado.</p>}
      </div>
    </form>
  );
}
