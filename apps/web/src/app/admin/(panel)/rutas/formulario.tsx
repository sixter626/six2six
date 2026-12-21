"use client";

import { useActionState, startTransition } from "react";
import { guardarRuta, type EstadoFormulario } from "./acciones";
import { Tarjeta, BARRA_GUARDAR } from "@/components/admin/tarjeta";
import { SubirImagen } from "@/components/admin/subir-imagen";
import { SubirArchivo } from "@/components/admin/subir-archivo";

export type RutaFormulario = {
  id?: string;
  slug?: string;
  nombre?: string;
  zona?: string | null;
  region?: string | null;
  foto_url?: string | null;
  descripcion?: string | null;
  km?: number | null;
  duracion?: string | null;
  desnivel?: number | null;
  dificultad?: number | null;
  trafico?: number | null;
  tipo?: string | null;
  gpx_url?: string | null;
  maps_url?: string | null;
  anios?: string | null;
  orden?: number;
  publicada?: boolean;
};

const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-1.5 text-[13px] font-semibold";
const AYUDA = "font-normal text-gris-oscuro";

function Escala({ nombre, etiqueta, valor, textos }: { nombre: string; etiqueta: string; valor?: number | null; textos: string[] }) {
  return (
    <label className={ETIQ}>
      {etiqueta}
      <select name={nombre} defaultValue={valor ?? ""} className={CAMPO}>
        <option value="">Sin indicar</option>
        {[1, 2, 3, 4, 5].map((i) => (
          <option key={i} value={i}>
            {i} · {textos[i]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FormularioRuta({ r }: { r: RutaFormulario }) {
  const [estado, accion, guardando] = useActionState<EstadoFormulario, FormData>(guardarRuta, {});
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        const datos = new FormData(ev.currentTarget);
        startTransition(() => accion(datos));
      }}
      className="flex max-w-3xl flex-col gap-5"
    >
      {r.id && <input type="hidden" name="id" value={r.id} />}
      <Tarjeta titulo="Ruta">
        <div className="grid gap-4 md:grid-cols-2">
          <label className={ETIQ}>
            Nombre *
            <input name="nombre" required defaultValue={r.nombre} className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Dirección (slug)
            <input name="slug" defaultValue={r.slug} placeholder="Se crea con el nombre" className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Zona
            <input name="zona" defaultValue={r.zona ?? ""} placeholder="Sitges · Valls · Priorat" className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Región
            <input name="region" defaultValue={r.region ?? ""} placeholder="Cataluña" className={CAMPO} />
          </label>
          <label className={`${ETIQ} md:col-span-2`}>
            Descripción
            <textarea name="descripcion" rows={3} defaultValue={r.descripcion ?? ""} className="w-full border border-linea bg-blanco px-3 py-2 text-[13px] outline-none focus:border-negro" />
          </label>
          <label className={ETIQ}>
            Años en que la hemos hecho
            <input name="anios" defaultValue={r.anios ?? ""} placeholder="2027 · 2026 · 2025" className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Orden
            <input name="orden" type="number" defaultValue={r.orden ?? 0} className={CAMPO} />
            <span className={AYUDA}>Los números más bajos salen primero.</span>
          </label>
        </div>
      </Tarjeta>
      <Tarjeta titulo="Datos y valoración">
        <div className="grid gap-4 md:grid-cols-3">
          <label className={ETIQ}>
            Kilómetros
            <input name="km" type="number" min={0} defaultValue={r.km ?? ""} className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Duración
            <input name="duracion" defaultValue={r.duracion ?? ""} placeholder="4 h 30" className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Desnivel (m)
            <input name="desnivel" type="number" min={0} defaultValue={r.desnivel ?? ""} className={CAMPO} />
          </label>
          <Escala nombre="dificultad" etiqueta="Dificultad" valor={r.dificultad} textos={["", "Fácil", "Fácil", "Media", "Exigente", "Muy exigente"]} />
          <Escala nombre="trafico" etiqueta="Tráfico" valor={r.trafico} textos={["", "Muy poco", "Bajo", "Medio", "Alto", "Muy alto"]} />
          <label className={ETIQ}>
            Tipo
            <select name="tipo" defaultValue={r.tipo ?? ""} className={CAMPO}>
              <option value="">Sin indicar</option>
              <option value="montana">Montaña</option>
              <option value="costa">Costa</option>
              <option value="puertos">Puertos de montaña</option>
              <option value="mixta">Mixta</option>
            </select>
          </label>
        </div>
      </Tarjeta>
      <Tarjeta titulo="Foto y track">
        <div className="grid gap-6 md:grid-cols-2">
          <SubirImagen nombre="foto_url" etiqueta="Foto de la ruta (horizontal)" valor={r.foto_url} carpeta="rutas" proporcion="2 / 1" />
          <div className="flex flex-col gap-4">
            <SubirArchivo nombre="gpx_url" etiqueta="Track (archivo GPX)" valor={r.gpx_url} carpeta="rutas/gpx" aceptar=".gpx,application/gpx+xml,application/xml,text/xml" />
            <span className="text-[13px] text-gris-oscuro">Con el GPX, la app dibuja el recorrido y permite descargarlo.</span>
            <label className={ETIQ}>
              Enlace de Google Maps
              <input name="maps_url" type="url" defaultValue={r.maps_url ?? ""} placeholder="https://maps.app.goo.gl/…" className={CAMPO} />
            </label>
          </div>
        </div>
      </Tarjeta>
      <Tarjeta titulo="Visibilidad">
        <label className="flex items-center gap-3 font-semibold">
          <input type="checkbox" name="publicada" defaultChecked={r.publicada ?? true} className="size-4" />
          Visible en la app (Club → Rutas)
        </label>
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
