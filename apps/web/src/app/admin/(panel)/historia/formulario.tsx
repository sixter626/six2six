"use client";

import { useActionState, startTransition } from "react";
import { guardarHistoria, type EstadoHistoria } from "./acciones";
import { Tarjeta, BARRA_GUARDAR } from "@/components/admin/tarjeta";
import { EditorLista } from "@/components/admin/editor-lista";

export function FormularioHistoria({ capitulos, cifras }: { capitulos: Record<string, string>[]; cifras: Record<string, string>[] }) {
  const [estado, accion, guardando] = useActionState<EstadoHistoria, FormData>(guardarHistoria, {});
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        const datos = new FormData(ev.currentTarget);
        startTransition(() => accion(datos));
      }}
      className="flex max-w-5xl flex-col gap-5"
    >
      <Tarjeta titulo="Cifras" ayuda="Las cifras grandes de arriba de la página.">
        <EditorLista
          nombre="cifras"
          carpeta="historia"
          campos={[
            { clave: "valor", etiqueta: "Cifra", placeholder: "20", ancho: "md:w-28 md:flex-none" },
            { clave: "etiqueta", etiqueta: "Texto", placeholder: "años desde 2006" },
          ]}
          iniciales={cifras}
          textoAnadir="Añadir cifra"
          vacio="Sin cifras."
        />
      </Tarjeta>

      <Tarjeta
        titulo="Capítulos"
        ayuda="Cada capítulo es una fila con foto al lado. Si marcas «Destacado», sale como card grande con la foto de fondo. Las etiquetas van separadas por comas."
      >
        <EditorLista
          nombre="capitulos"
          carpeta="historia"
          campos={[
            { clave: "foto", etiqueta: "Foto", tipo: "media" },
            { clave: "anio", etiqueta: "Años", placeholder: "2017–2018", ancho: "md:w-32 md:flex-none" },
            { clave: "titulo", etiqueta: "Título", placeholder: "La segunda década" },
            { clave: "destacado", etiqueta: "Destacado", tipo: "si-no" },
            { clave: "texto", etiqueta: "Texto", tipo: "area" },
            { clave: "hitos", etiqueta: "Etiquetas", placeholder: "Croacia, Dolomitas, Imola", ancho: "md:min-w-full" },
          ]}
          iniciales={capitulos}
          textoAnadir="Nuevo capítulo"
          vacio="Sin capítulos."
        />
      </Tarjeta>

      <div className={BARRA_GUARDAR}>
        <button disabled={guardando} className="rounded-full bg-verde px-5 py-2 font-bold text-blanco disabled:opacity-50">
          {guardando ? "Guardando…" : "Guardar"}
        </button>
        {estado.error && <p role="alert" className="font-semibold text-red-700">{estado.error}</p>}
        {estado.ok && <p role="status" className="font-semibold text-verde-texto">Guardado. Ya está en la web.</p>}
        {estado.avisos?.map((a) => (
          <p key={a} className="w-full text-[13px] text-red-700">{a}</p>
        ))}
      </div>
    </form>
  );
}
