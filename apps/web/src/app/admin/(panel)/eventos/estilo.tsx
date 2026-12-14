"use client";

import { useState } from "react";
import { BLOQUES, coloresFicha, cssFicha, urlsFuentes, type BloqueFicha, type EstiloFicha, type EstiloTexto } from "@/lib/estilo-ficha";
import { FUENTES, VARIANTES } from "@/lib/fuente-titulo";

const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-1.5 text-[13px] font-semibold";
const AYUDA = "text-[12px] font-normal text-gris-oscuro";

// Estilo de la ficha del tour: colores, tipografías de títulos y textos y ajuste por bloque.
// Se guarda entero en el campo oculto "estilo_json".
export function EditorEstilo({ inicial, titulo }: { inicial: EstiloFicha | null; titulo: string }) {
  const [e, setE] = useState<EstiloFicha>(inicial ?? {});
  const set = (cambio: Partial<EstiloFicha>) => setE((x) => ({ ...x, ...cambio }));
  const setBloque = (id: BloqueFicha, t: EstiloTexto) =>
    setE((x) => {
      const bloques = { ...(x.bloques ?? {}) };
      if (Object.values(t).some((v) => v !== undefined && v !== "")) bloques[id] = t;
      else delete bloques[id];
      return { ...x, bloques };
    });
  const c = coloresFicha(e, "#0B0B0C");

  return (
    <div className="flex flex-col gap-6">
      <input type="hidden" name="estilo_json" value={JSON.stringify(e)} />
      <datalist id="fuentes-google-ficha">
        {FUENTES.map((x) => (
          <option key={x} value={x} />
        ))}
      </datalist>

      <div className="flex flex-col gap-3">
        <span className="text-[13px] font-bold">Colores de la página</span>
        <div className="flex flex-wrap gap-6">
          <Color etiqueta="Fondo" valor={e.color_fondo} porDefecto="#0B0B0C" onChange={(v) => set({ color_fondo: v })} />
          <Color etiqueta="Texto" valor={e.texto} porDefecto={c.texto} onChange={(v) => set({ texto: v })} automatico />
          <Color etiqueta="Texto secundario" valor={e.suave} porDefecto={c.suave} onChange={(v) => set({ suave: v })} automatico />
          <Color etiqueta="Acento" valor={e.acento} porDefecto="#00904F" onChange={(v) => set({ acento: v })} />
        </div>
        <span className={AYUDA}>Texto y secundario en "Automático" se ponen claros u oscuros según el fondo. Si eliges un color, se usa siempre ese.</span>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Tipo etiqueta="Títulos" valor={e.titulos ?? {}} onChange={(t) => set({ titulos: t })} conMayusculas conColor />
        <Tipo etiqueta="Textos" valor={e.cuerpo ?? {}} onChange={(t) => set({ cuerpo: t })} />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-bold">Ajuste por bloque</span>
        <span className={AYUDA}>Opcional. Lo que dejes vacío sigue el estilo general de la página.</span>
        {BLOQUES.map(([id, nombre]) => {
          const b = e.bloques?.[id] ?? {};
          const activo = Object.values(b).some((v) => v !== undefined && v !== "");
          return (
            <details key={id} className="rounded-[5px] border border-linea px-4 py-2 open:pb-4">
              <summary className="cursor-pointer py-1 text-[13px] font-semibold">
                {nombre} {activo && <span className="ml-2 rounded-full bg-superficie px-2 py-0.5 text-[11px] text-gris-oscuro">Personalizado</span>}
              </summary>
              <div className="mt-3 flex flex-col gap-3">
                <Tipo etiqueta="" valor={b} onChange={(t) => setBloque(id, t)} conMayusculas conColor colorAutomatico />
                {activo && (
                  <button type="button" onClick={() => setBloque(id, {})} className="self-start text-[12px] font-semibold text-gris-oscuro underline">
                    Volver al estilo general
                  </button>
                )}
              </div>
            </details>
          );
        })}
      </div>

      {/* Vista previa */}
      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-bold">Vista previa</span>
        {urlsFuentes(e).map((u) => (
          <link key={u} rel="stylesheet" href={u} />
        ))}
        <style>{cssFicha(e, "#previa-estilo", "#0B0B0C")}</style>
        <div id="previa-estilo" className="flex flex-col gap-5 rounded-[10px] border border-linea p-6">
          <div data-bloque="hero" className="flex flex-col gap-2">
            <span className="titulo text-[40px] leading-[0.95]">{titulo || "Europe Tour"}</span>
            <p className="t-bloque m-0 text-base">Subtítulo del hero</p>
          </div>
          <p data-bloque="destacado" className="t-bloque m-0 text-xl leading-snug font-medium">Texto destacado: siete días cruzando los Alpes por sus mejores puertos.</p>
          <div data-bloque="hoteles" className="flex flex-col gap-1">
            <span data-acento className="text-[11px] font-bold tracking-[0.14em]" style={{ color: c.acento }}>
              HOTELES
            </span>
            <span className="titulo text-2xl">Dormir en el Atlas</span>
            <p className="t-bloque m-0 text-sm">Riads en la medina y kasbahs a pie de montaña.</p>
          </div>
          <p className="t-suave m-0 text-sm">Texto secundario · 6 etapas · 3.200 km</p>
        </div>
      </div>
    </div>
  );
}

function Color({ etiqueta, valor, porDefecto, onChange, automatico = false }: { etiqueta: string; valor?: string; porDefecto: string; onChange: (v: string | undefined) => void; automatico?: boolean }) {
  return (
    <div className={ETIQ}>
      {etiqueta}
      <div className="flex items-center gap-2">
        <input type="color" value={valor || porDefecto} onChange={(ev) => onChange(ev.target.value)} className="h-9 w-16 border border-linea" aria-label={etiqueta} />
        {valor ? (
          <button type="button" onClick={() => onChange(undefined)} className="text-[12px] font-semibold text-gris-oscuro underline">
            {automatico ? "Automático" : "Por defecto"}
          </button>
        ) : (
          <span className={AYUDA}>{automatico ? "Automático" : "Por defecto"}</span>
        )}
      </div>
    </div>
  );
}

function Tipo({
  etiqueta,
  valor,
  onChange,
  conMayusculas = false,
  conColor = false,
  colorAutomatico = false,
}: {
  etiqueta: string;
  valor: EstiloTexto;
  onChange: (t: EstiloTexto) => void;
  conMayusculas?: boolean;
  conColor?: boolean;
  colorAutomatico?: boolean;
}) {
  const cambiar = (c: Partial<EstiloTexto>) => onChange({ ...valor, ...c });
  return (
    <div className="flex flex-col gap-3">
      {etiqueta && <span className="text-[13px] font-bold">{etiqueta}</span>}
      <div className="grid gap-3 md:grid-cols-[2fr_1.3fr]">
        <label className={ETIQ}>
          Fuente (Google Fonts)
          <input
            list="fuentes-google-ficha"
            value={valor.familia ?? ""}
            onChange={(ev) => cambiar({ familia: ev.target.value || undefined })}
            placeholder="Archivo (marca)"
            className={CAMPO}
          />
        </label>
        <label className={ETIQ}>
          Estilo
          <select value={valor.variante ?? ""} onChange={(ev) => cambiar({ variante: ev.target.value || undefined })} className={CAMPO}>
            <option value="">Por defecto</option>
            {VARIANTES.flatMap(([peso, nombre]) => [
              <option key={peso} value={peso}>
                {nombre}
              </option>,
              <option key={`${peso}i`} value={`${peso}i`}>
                {nombre} Italic
              </option>,
            ])}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-end gap-6">
        {conMayusculas && (
          <label className={ETIQ}>
            Mayúsculas
            <select
              value={valor.mayusculas === undefined ? "" : valor.mayusculas ? "si" : "no"}
              onChange={(ev) => cambiar({ mayusculas: ev.target.value === "" ? undefined : ev.target.value === "si" })}
              className={`${CAMPO} !w-36`}
            >
              <option value="">Por defecto</option>
              <option value="si">Sí</option>
              <option value="no">No</option>
            </select>
          </label>
        )}
        {conColor && (
          <Color etiqueta="Color" valor={valor.color} porDefecto="#FFFFFF" onChange={(v) => cambiar({ color: v })} automatico={colorAutomatico || true} />
        )}
      </div>
    </div>
  );
}
