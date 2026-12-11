"use client";

import { useActionState, useState } from "react";
import { guardarHome, type EstadoHome } from "./acciones";
import { Tarjeta, BARRA_GUARDAR } from "@/components/admin/tarjeta";
import { SubirImagen } from "@/components/admin/subir-imagen";
import type { AjustesHome } from "@/lib/home";
import { cssFuente, urlFuente, type FuenteTitulo } from "@/lib/fuente-titulo";

const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const AREA = "w-full border border-linea bg-blanco px-3 py-2 text-[13px] outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-1.5 text-[13px] font-semibold";
const AYUDA = "font-normal text-gris-oscuro";

function Bloque({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <Tarjeta titulo={titulo} ayuda={ayuda}>
      {children}
    </Tarjeta>
  );
}

export function FormularioHome({
  ajustes,
  eventos,
}: {
  ajustes: AjustesHome;
  eventos: { id: string; etiqueta: string; pasado: boolean }[];
}) {
  const [estado, accion, guardando] = useActionState<EstadoHome, FormData>(guardarHome, {});
  const h = ajustes.hero;
  const [origen, setOrigen] = useState(h.origen);
  const [media, setMedia] = useState(h.media ?? "imagen");
  const [opacidad, setOpacidad] = useState(Math.round((h.capa_opacidad ?? 0) * 100));
  const [color, setColor] = useState(h.capa_color ?? "#000000");
  const [oscurecer, setOscurecer] = useState(ajustes.sixter?.oscurecer ?? 60);
  const propio = origen === "propio";
  const pasados = eventos.filter((e) => e.pasado);

  return (
    <form action={accion} className="flex max-w-4xl flex-col gap-5">
      <Bloque
        titulo="Hero"
        ayuda={
          propio
            ? "Contenido propio: sale exactamente lo que escribas aquí."
            : "Lo que dejes vacío se toma del evento. Rellena un campo solo si quieres cambiarlo en la Home."
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className={ETIQ}>
            Qué sale en el hero
            <select name="origen" value={origen} onChange={(e) => setOrigen(e.target.value as typeof origen)} className={CAMPO}>
              <option value="auto">El próximo evento (automático)</option>
              <option value="evento">Un evento que elijo</option>
              <option value="propio">Contenido propio (no es un evento)</option>
            </select>
          </label>
          {origen === "evento" && (
            <label className={ETIQ}>
              Evento
              <select name="evento_id" defaultValue={h.evento_id ?? ""} className={CAMPO}>
                <option value="">Elige un evento…</option>
                {eventos.map((e) => (
                  <option key={e.id} value={e.id}>{e.etiqueta}</option>
                ))}
              </select>
            </label>
          )}
          <label className={ETIQ}>
            Etiqueta
            <input name="etiqueta" defaultValue={h.etiqueta} placeholder={propio ? "Ej.: 20 ANIVERSARIO (vacía = no sale)" : "Del evento"} className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Línea junto a la etiqueta
            <input name="meta" defaultValue={h.meta} placeholder={propio ? "Ej.: Junio 2027" : "Mes · Plazas limitadas"} className={CAMPO} />
          </label>
          <label className={`${ETIQ} md:col-span-2`}>
            Título{propio && " *"}
            <input name="titulo" defaultValue={h.titulo} placeholder={propio ? "" : "Nombre del evento"} className={CAMPO} />
          </label>
          <SelectorFuente inicial={h.fuente} titulo={h.titulo || "Collection Tour"} />
          <label className={`${ETIQ} md:col-span-2`}>
            Texto
            <textarea name="texto" rows={2} defaultValue={h.texto} placeholder={propio ? "" : "Resumen del evento"} className={AREA} />
          </label>
          <label className={ETIQ}>
            Texto del botón
            <input name="cta" defaultValue={h.cta} placeholder="Ver evento" className={CAMPO} />
            <span className={AYUDA}>Déjalo vacío para no mostrar botón.</span>
          </label>
          <label className={ETIQ}>
            Enlace del botón
            <input name="href" defaultValue={h.href} placeholder={propio ? "/membership o https://…" : "La ficha del evento"} className={CAMPO} />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className={ETIQ}>
            Fondo
            <select name="media" value={media} onChange={(e) => setMedia(e.target.value as "imagen" | "video")} className={CAMPO}>
              <option value="imagen">Foto</option>
              <option value="video">Vídeo en bucle</option>
            </select>
            {!propio && <span className={AYUDA}>Si no subes nada, se usa la foto o vídeo del evento.</span>}
          </label>
          <label className={ETIQ}>
            Encuadre de la foto
            <select name="posicion" defaultValue={h.posicion ?? "center"} className={CAMPO}>
              <option value="top">Arriba</option>
              <option value="center">Centrada</option>
              <option value="bottom">Abajo</option>
            </select>
            <span className={AYUDA}>Qué parte de la foto se prioriza cuando no cabe entera.</span>
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <SubirImagen nombre="imagen" etiqueta={media === "video" ? "Foto de reserva (mientras carga el vídeo)" : "Foto"} valor={h.imagen} carpeta="home" proporcion="16 / 9" />
          {media === "video" && (
            <SubirImagen nombre="video" etiqueta="Vídeo (MP4, corto y ligero)" valor={h.video} carpeta="home" proporcion="16 / 9" aceptar="video/mp4,video/webm" />
          )}
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-[13px] font-semibold">Capa de color sobre la foto</span>
          <div className="flex flex-wrap items-center gap-5">
            <input type="color" name="capa_color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Color de la capa" className="h-9 w-12 border border-linea" />
            <input
              type="range"
              name="capa_opacidad"
              min={0}
              max={90}
              step={5}
              value={opacidad}
              onChange={(e) => setOpacidad(Number(e.target.value))}
              aria-label="Intensidad de la capa"
              className="w-64 accent-[#00904F]"
            />
            <span className="text-[13px]">{opacidad === 0 ? "Sin capa" : `${opacidad} %`}</span>
            <span className="relative block h-9 w-20 border border-linea bg-[linear-gradient(135deg,#9AA0A6,#E4E6E8)]">
              <span className="absolute inset-0" style={{ background: color, opacity: opacidad / 100 }} />
            </span>
          </div>
        </div>
      </Bloque>

      <Bloque titulo="Eventos recientes" ayuda="Elige qué eventos salen y en qué orden. El primero es el grande. Si no eliges ninguno, salen los últimos celebrados.">
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <label key={i} className={ETIQ}>
              {i === 1 ? "Destacado (grande)" : `Evento ${i}`}
              <select name={`reciente_${i}`} defaultValue={ajustes.recientes[i - 1] ?? ""} className={CAMPO}>
                <option value="">{i === 1 ? "Automático" : "—"}</option>
                {pasados.map((e) => (
                  <option key={e.id} value={e.id}>{e.etiqueta}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </Bloque>

      <Bloque titulo="20 años recorriendo Europa" ayuda="La foto del bloque de Historia, junto al texto.">
        <div className="grid gap-4 md:grid-cols-2">
          <SubirImagen nombre="historia_foto" etiqueta="Foto" valor={ajustes.historia?.foto} carpeta="home" proporcion="6 / 5" />
          <label className={ETIQ}>
            Encuadre de la foto
            <select name="historia_posicion" defaultValue={ajustes.historia?.posicion ?? "center"} className={CAMPO}>
              <option value="top">Arriba</option>
              <option value="center">Centrada</option>
              <option value="bottom">Abajo</option>
            </select>
          </label>
        </div>
      </Bloque>

      <Bloque titulo="Hazte Sixter" ayuda="La foto de fondo del bloque que invita a hacerse miembro. Va oscurecida para que el texto blanco se lea bien.">
        <div className="grid gap-4 md:grid-cols-2">
          <SubirImagen nombre="sixter_foto" etiqueta="Foto de fondo (horizontal, grande)" valor={ajustes.sixter?.foto} carpeta="home" proporcion="16 / 9" />
          <div className="flex flex-col gap-4">
            <label className={ETIQ}>
              Encuadre de la foto
              <select name="sixter_posicion" defaultValue={ajustes.sixter?.posicion ?? "center"} className={CAMPO}>
                <option value="top">Arriba</option>
                <option value="center">Centrada</option>
                <option value="bottom">Abajo</option>
              </select>
            </label>
            <label className={ETIQ}>
              Oscurecer la foto
              <span className="flex items-center gap-4">
                <input
                  type="range"
                  name="sixter_oscurecer"
                  min={0}
                  max={90}
                  step={5}
                  value={oscurecer}
                  onChange={(e) => setOscurecer(Number(e.target.value))}
                  className="w-56 accent-[#00904F]"
                />
                <span className="font-normal">{oscurecer} %</span>
              </span>
            </label>
          </div>
        </div>
      </Bloque>

      <Bloque titulo="6TO6TV" ayuda="Pega el enlace del vídeo destacado (el grande). La foto y el título se leen solos. Al lado salen automáticamente los últimos Shorts del canal 6to6TV, que se actualizan solos cada hora.">
        <div className="grid gap-4 md:grid-cols-2">
          <label className={ETIQ}>
            Enlace de YouTube
            <input name="tv_url" type="url" defaultValue={ajustes.tv.url} placeholder="https://www.youtube.com/watch?v=…" className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Título (opcional)
            <input name="tv_titulo" defaultValue={ajustes.tv.titulo} placeholder="El del vídeo en YouTube" className={CAMPO} />
          </label>
        </div>
        {ajustes.tv.foto && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ajustes.tv.foto} alt="" className="aspect-video w-72 object-cover" />
        )}
      </Bloque>

      <Bloque
        titulo="Instagram"
        ayuda="Las 6 últimas publicaciones de @6to6motor llegan a través de Behold (gratis). Pega aquí el enlace de su feed JSON. Se actualiza solo una vez al día."
      >
        <label className={ETIQ}>
          Enlace del feed de Behold
          <input name="instagram" type="url" defaultValue={ajustes.instagram} placeholder="https://feeds.behold.so/…" className={CAMPO} />
        </label>
      </Bloque>

      <Bloque titulo="Productos destacados" ayuda="Pega hasta 8 enlaces de productos de la tienda Shopify, en orden de importancia. Foto, nombre y precio se leen solos al guardar. Salen en una fila: tantos como quepan en la pantalla. Si no hay ninguno, el bloque no sale.">
        <label className={ETIQ}>
          Enlace “Ir a la tienda”
          <input name="tienda" type="url" defaultValue={ajustes.tienda} placeholder="https://shop.6to6motor.com" className={CAMPO} />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const p = ajustes.productos[i - 1];
            return (
              <div key={i} className="flex gap-3">
                <span className="block size-12 shrink-0 bg-superficie">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p?.foto && <img src={p.foto} alt="" className="size-full object-cover" />}
                </span>
                <label className={`${ETIQ} flex-1`}>
                  Producto {i}
                  <input name={`producto_${i}`} type="url" defaultValue={p?.url} placeholder="https://…/products/…" className={CAMPO} />
                  {p?.titulo && <span className={AYUDA}>{p.titulo} · {p.precio}</span>}
                  {p?.error && <span className="font-normal text-red-700">{p.error}</span>}
                </label>
              </div>
            );
          })}
        </div>
      </Bloque>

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

const FUENTES = [
  "Archivo", "Anton", "Bebas Neue", "Oswald", "Barlow Condensed", "Big Shoulders Display", "Saira Condensed", "Teko",
  "Montserrat", "Inter", "Space Grotesk", "Syne", "Unbounded", "Archivo Black", "Archivo Narrow", "Michroma", "Orbitron",
  "Exo 2", "Rajdhani", "Russo One", "Chakra Petch", "Playfair Display", "Bodoni Moda", "DM Serif Display", "Cormorant Garamond",
  "Fraunces", "Libre Caslon Display", "Instrument Serif", "Abril Fatface", "Italiana", "Cinzel", "Poppins", "Manrope",
];
const VARIANTES = [
  ["100", "Thin"], ["200", "ExtraLight"], ["300", "Light"], ["400", "Regular"], ["500", "Medium"],
  ["600", "SemiBold"], ["700", "Bold"], ["800", "ExtraBold"], ["900", "Black"],
];

/** Elige una fuente de Google Fonts y su variante para el título del hero, con vista previa. */
function SelectorFuente({ inicial, titulo }: { inicial?: FuenteTitulo; titulo: string }) {
  const [familia, setFamilia] = useState(inicial?.familia ?? "");
  const [variante, setVariante] = useState(inicial?.variante ?? "700");
  const [mayusculas, setMayusculas] = useState(inicial?.mayusculas !== false);
  const f: FuenteTitulo = { familia: familia.trim(), variante, mayusculas };
  return (
    <div className="flex flex-col gap-3 md:col-span-2">
      <div className="grid gap-4 md:grid-cols-[2fr_1fr_auto] md:items-end">
        <label className={ETIQ}>
          Fuente del título (Google Fonts)
          <input
            name="fuente_familia"
            list="fuentes-google"
            value={familia}
            onChange={(e) => setFamilia(e.target.value)}
            placeholder="Archivo (la de la marca). Escribe cualquier fuente de Google Fonts"
            className={CAMPO}
          />
          <datalist id="fuentes-google">
            {FUENTES.map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
        </label>
        <label className={ETIQ}>
          Variante
          <select name="fuente_variante" value={variante} onChange={(e) => setVariante(e.target.value)} className={CAMPO}>
            {VARIANTES.flatMap(([peso, nombre]) => [
              <option key={peso} value={peso}>{nombre}</option>,
              <option key={`${peso}i`} value={`${peso}i`}>{nombre} Italic</option>,
            ])}
          </select>
        </label>
        <label className="flex h-9 items-center gap-2 font-semibold">
          <input type="checkbox" name="fuente_mayusculas" checked={mayusculas} onChange={(e) => setMayusculas(e.target.checked)} className="size-4" />
          Mayúsculas
        </label>
      </div>
      {f.familia && (
        <div className="overflow-hidden rounded-[10px] bg-negro px-6 py-5 text-blanco">
          <link rel="stylesheet" href={urlFuente(f)} />
          <style>{cssFuente(f)}</style>
          <p className="hero-titulo m-0 text-[44px] leading-[0.95]">{titulo}</p>
        </div>
      )}
      <span className={AYUDA}>Déjala vacía para usar Archivo, la tipografía de la marca. No todas las fuentes tienen todas las variantes: si eliges una que no existe, al guardar te avisa.</span>
    </div>
  );
}
