"use client";

import { Tarjeta, BARRA_GUARDAR } from "@/components/admin/tarjeta";
import { useActionState, useState, startTransition } from "react";
import { guardarEvento, type EstadoFormulario } from "./acciones";
import { SubirImagen } from "@/components/admin/subir-imagen";
import { EditorHighlights, type Highlight } from "./highlights";
import { EditorLista } from "@/components/admin/editor-lista";
import { EditorEstilo } from "./estilo";
import type { EstiloFicha } from "@/lib/estilo-ficha";

export type EventoFormulario = {
  id?: string;
  titulo?: string;
  slug?: string;
  serie?: string | null;
  tipo?: string;
  subtitulo?: string | null;
  resumen?: string | null;
  texto_destacado?: string | null;
  fecha_inicio?: string;
  fecha_fin?: string;
  lugar_salida?: string | null;
  distancia_km?: number | null;
  recorrido_titulo?: string | null;
  recorrido_texto?: string | null;
  recorrido_foto_url?: string | null;
  salida_nombre?: string | null;
  salida_media_url?: string | null;
  comida_nombre?: string | null;
  comida_media_url?: string | null;
  salida_texto?: string | null;
  comida_texto?: string | null;
  hoteles_titulo?: string | null;
  hoteles_texto?: string | null;
  hoteles_media_url?: string | null;
  poster_url?: string | null;
  hero_tipo?: string;
  hero_url?: string | null;
  plazas_totales?: number | null;
  lista_espera?: boolean;
  inscripcion_abre?: string;
  inscripcion_cierra?: string;
  whatsapp_grupo_url?: string | null;
  roadbook_url?: string | null;
  publicado?: boolean;
  visible_en_web?: boolean;
  estilo?: EstiloFicha | null;
  video_url?: string | null;
  drive_url?: string | null;
  cronica_post_id?: string | null;
};

export type ExtrasEvento = {
  cronicas: { id: string; titulo: string; fecha: string }[];
  galeria?: { fotos: number; enWix: number } | null;
  highlights?: Highlight[];
  cifras?: Record<string, string>[];
  etapas?: Record<string, string>[];
  hoteles?: Record<string, string>[];
  videos?: Record<string, string>[];
};

const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const AREA = "w-full border border-linea bg-blanco px-3 py-2 text-[13px] outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-1.5 text-[13px] font-semibold";

const HORAS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTOS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

// Fecha y hora por separado: la hora viene puesta (inicio 9:00, fin 18:00) y se puede cambiar.
function FechaHora({ nombre, etiqueta, valor, horaPorDefecto, obligatorio = false }: { nombre: string; etiqueta: string; valor?: string; horaPorDefecto: string; obligatorio?: boolean }) {
  const [fecha, setFecha] = useState(valor ? valor.slice(0, 10) : "");
  const [hora, setHora] = useState(valor ? valor.slice(11, 16) : horaPorDefecto);
  const hh = hora.slice(0, 2);
  // Minutos de 5 en 5; una hora antigua que no encaje se redondea hacia abajo
  const mm = String(Math.floor(Number(hora.slice(3, 5)) / 5) * 5).padStart(2, "0");
  return (
    <div className={ETIQ}>
      <span>{etiqueta}</span>
      <input type="hidden" name={nombre} value={fecha ? `${fecha}T${hh}:${mm}` : ""} />
      <div className="flex gap-2">
        <input type="date" aria-label={`${etiqueta.replace(" *", "")}: fecha`} required={obligatorio} value={fecha} onChange={(e) => setFecha(e.target.value)} className={CAMPO} />
        <select aria-label={`${etiqueta.replace(" *", "")}: hora`} value={hh} onChange={(e) => setHora(`${e.target.value}:${mm}`)} className={`${CAMPO} !w-[72px] shrink-0`}>
          {HORAS.map((h) => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
        <select aria-label={`${etiqueta.replace(" *", "")}: minutos`} value={mm} onChange={(e) => setHora(`${hh}:${e.target.value}`)} className={`${CAMPO} !w-[72px] shrink-0`}>
          {MINUTOS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return <Tarjeta titulo={titulo}>{children}</Tarjeta>;
}

export function FormularioEvento({ evento, extras }: { evento: EventoFormulario; extras?: ExtrasEvento }) {
  const [estado, accion, guardando] = useActionState<EstadoFormulario, FormData>(guardarEvento, {});
  const [tipo, setTipo] = useState(evento.tipo ?? "ruta");
  const carpeta = `eventos/${evento.id ?? "nuevos"}`;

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
      {evento.id && <input type="hidden" name="id" value={evento.id} />}

      <Bloque titulo="Lo básico">
        <div className="grid gap-4 md:grid-cols-2">
          <label className={ETIQ}>
            Nombre del evento *
            <input name="titulo" required defaultValue={evento.titulo} placeholder="Ruta Calçotada" className={CAMPO} />
            <span className="font-normal text-gris-oscuro">Sin el año: la fecha ya lo muestra y la dirección web lo añade sola.</span>
          </label>
          <label className={ETIQ}>
            Tipo *
            <select name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className={CAMPO}>
              <option value="ruta">Ruta</option>
              <option value="tour">Tour</option>
              <option value="trackday">Trackday</option>
              <option value="gala">Gala</option>
              <option value="otro">Otro</option>
            </select>
          </label>
          <label className={ETIQ}>
            Subtítulo
            <input name="subtitulo" defaultValue={evento.subtitulo ?? ""} placeholder="Del Estrecho al Alto Atlas" className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Serie
            <input name="serie" defaultValue={evento.serie ?? ""} placeholder="ruta-calcotada" className={CAMPO} />
            <span className="font-normal text-gris-oscuro">Agrupa las ediciones de un mismo evento para “Ediciones anteriores”.</span>
          </label>
          <FechaHora nombre="fecha_inicio" etiqueta="Inicio *" valor={evento.fecha_inicio} horaPorDefecto="09:00" obligatorio />
          <FechaHora nombre="fecha_fin" etiqueta="Fin" valor={evento.fecha_fin} horaPorDefecto="18:00" />
          {tipo !== "tour" && (
            <>
              <label className={ETIQ}>
                Lugar de salida
                <input name="lugar_salida" defaultValue={evento.lugar_salida ?? ""} placeholder="Valls, Tarragona" className={CAMPO} />
              </label>
              <label className={ETIQ}>
                Distancia (km)
                <input name="distancia_km" type="number" min={0} defaultValue={evento.distancia_km ?? ""} className={CAMPO} />
              </label>
            </>
          )}
        </div>
      </Bloque>

      <Bloque titulo="Imágenes">
        <div className="grid gap-4 md:grid-cols-2">
          <SubirImagen nombre="poster_url" etiqueta="Póster 3:4 (listados y tarjetas)" valor={evento.poster_url} carpeta={carpeta} />
          <div className="flex flex-col gap-4">
            <label className={ETIQ}>
              Hero de la ficha
              <select name="hero_tipo" defaultValue={evento.hero_tipo ?? "imagen"} className={CAMPO}>
                <option value="imagen">Foto</option>
                <option value="video">Vídeo en bucle</option>
              </select>
            </label>
            <SubirImagen
              nombre="hero_url"
              etiqueta="Foto o vídeo a sangre"
              valor={evento.hero_url}
              carpeta={carpeta}
              proporcion="16 / 9"
              aceptar="image/*,video/mp4,video/webm"
            />
          </div>
        </div>
      </Bloque>

      <Bloque titulo="Textos de la ficha">
        <label className={ETIQ}>
          Texto destacado
          <textarea name="texto_destacado" rows={4} defaultValue={evento.texto_destacado ?? ""} className={AREA} />
        </label>
        <label className={ETIQ}>
          Resumen (tarjetas y buscadores)
          <textarea name="resumen" rows={2} defaultValue={evento.resumen ?? ""} className={AREA} />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className={ETIQ}>
            Título del bloque de recorrido
            <input name="recorrido_titulo" defaultValue={evento.recorrido_titulo ?? ""} placeholder={tipo === "tour" ? "El recorrido" : "La Ruta"} className={CAMPO} />
          </label>
        </div>
        <label className={ETIQ}>
          Texto del recorrido
          <textarea name="recorrido_texto" rows={4} defaultValue={evento.recorrido_texto ?? ""} className={AREA} />
        </label>
        <SubirImagen
          nombre="recorrido_foto_url"
          etiqueta={tipo === "tour" ? "Mapa del recorrido (imagen; se ve entera, sin recortar)" : "Foto o vídeo de fondo de La Ruta"}
          valor={evento.recorrido_foto_url}
          carpeta={carpeta}
          proporcion="16 / 9"
          aceptar="image/*,video/mp4,video/webm"
        />
      </Bloque>

      {tipo === "tour" && (
        <Tarjeta titulo="Cifras del tour" ayuda="Los números grandes bajo el texto destacado: 8 países, 3.200 km, 6 días… Hasta 5 en una fila.">
          <EditorLista
            nombre="cifras"
            campos={[
              { clave: "valor", etiqueta: "Cifra", placeholder: "3.200", ancho: "md:w-32" },
              { clave: "etiqueta", etiqueta: "Texto", placeholder: "kilómetros" },
            ]}
            iniciales={extras?.cifras ?? []}
            carpeta={carpeta}
            textoAnadir="Añadir cifra"
            vacio="Sin cifras. Si no añades ninguna, el bloque no sale."
          />
        </Tarjeta>
      )}

      <Tarjeta titulo="Highlights" ayuda="Tarjetas verticales (3:4) que se deslizan en horizontal en la ficha. Foto, etiqueta corta (CARRETERA, BODEGA…) y título. Arrastra cada tarjeta para cambiar el orden (o usa las flechas).">
        <EditorHighlights iniciales={extras?.highlights ?? []} carpeta={carpeta} />
      </Tarjeta>

      {tipo !== "tour" && (
        <Tarjeta titulo="La Salida y La Comida" ayuda="Dos tarjetas debajo de La Ruta. Pon el nombre del punto de salida y del restaurante, un texto corto que sale debajo del nombre y una foto o un vídeo corto de fondo para cada uno. Si dejas una vacía, no sale.">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-3">
              <label className={ETIQ}>
                Punto de salida
                <input name="salida_nombre" defaultValue={evento.salida_nombre ?? ""} placeholder="Hotel Dolce Sitges" className={CAMPO} />
              </label>
              <label className={ETIQ}>
                Texto corto
                <textarea name="salida_texto" rows={2} defaultValue={evento.salida_texto ?? ""} placeholder="Café y briefing a las 9:00 frente al mar." className={AREA} />
              </label>
              <SubirImagen nombre="salida_media_url" etiqueta="Foto o vídeo de fondo" valor={evento.salida_media_url} carpeta={carpeta} proporcion="4 / 3" aceptar="image/*,video/mp4,video/webm" />
            </div>
            <div className="flex flex-col gap-3">
              <label className={ETIQ}>
                Restaurante
                <input name="comida_nombre" defaultValue={evento.comida_nombre ?? ""} placeholder="Masia Bou, Valls" className={CAMPO} />
              </label>
              <label className={ETIQ}>
                Texto corto
                <textarea name="comida_texto" rows={2} defaultValue={evento.comida_texto ?? ""} placeholder="Calçotada tradicional en la masía, con mesa reservada para el grupo." className={AREA} />
              </label>
              <SubirImagen nombre="comida_media_url" etiqueta="Foto o vídeo de fondo" valor={evento.comida_media_url} carpeta={carpeta} proporcion="4 / 3" aceptar="image/*,video/mp4,video/webm" />
            </div>
          </div>
        </Tarjeta>
      )}

      {tipo === "tour" && (
        <>
          <Tarjeta titulo="El recorrido · etapas" ayuda="Las paradas del tour, día a día. Salen en una línea bajo el mapa del recorrido (se sube en Textos de la ficha). Los km de cada etapa se suman solos.">
            <EditorLista
              nombre="etapas"
              campos={[
                { clave: "dia", etiqueta: "Día", tipo: "numero", placeholder: "1", ancho: "md:w-20" },
                { clave: "origen", etiqueta: "Desde", placeholder: "Madrid" },
                { clave: "destino", etiqueta: "Hasta", placeholder: "Burdeos" },
                { clave: "km", etiqueta: "Km", tipo: "numero", placeholder: "690", ancho: "md:w-24" },
              ]}
              iniciales={extras?.etapas ?? []}
              carpeta={carpeta}
              textoAnadir="Añadir etapa"
              vacio="Sin etapas todavía."
            />
          </Tarjeta>

          <Tarjeta titulo="Hoteles" ayuda="Card ancha con foto o vídeo de fondo, un título, un texto y la lista de hoteles. Si no hay hoteles, el bloque no sale.">
            <div className="grid gap-4 md:grid-cols-2">
              <label className={ETIQ}>
                Título del bloque
                <input name="hoteles_titulo" defaultValue={evento.hoteles_titulo ?? ""} placeholder="Dormir en el Atlas" className={CAMPO} />
              </label>
              <label className={ETIQ}>
                Texto
                <textarea name="hoteles_texto" rows={2} defaultValue={evento.hoteles_texto ?? ""} placeholder="Riads en la medina y kasbahs a pie de montaña…" className={AREA} />
              </label>
            </div>
            <SubirImagen nombre="hoteles_media_url" etiqueta="Foto o vídeo de fondo" valor={evento.hoteles_media_url} carpeta={carpeta} proporcion="16 / 9" aceptar="image/*,video/mp4,video/webm" />
            <EditorLista
              nombre="hoteles"
              campos={[
                { clave: "foto_url", etiqueta: "Foto", tipo: "media" },
                { clave: "nombre", etiqueta: "Hotel", placeholder: "Riad Fès" },
                { clave: "ciudad", etiqueta: "Ciudad", placeholder: "Fez · 2 noches" },
                { clave: "web_url", etiqueta: "Web (opcional)", placeholder: "https://…" },
              ]}
              iniciales={extras?.hoteles ?? []}
              carpeta={carpeta}
              textoAnadir="Añadir hotel"
              vacio="Sin hoteles todavía."
            />
          </Tarjeta>

          <Tarjeta titulo="En vídeo" ayuda="Vídeos de YouTube de ediciones anteriores. El primero es el principal; los demás salen debajo como miniaturas.">
            <EditorLista
              nombre="videos"
              campos={[
                { clave: "url", etiqueta: "Enlace de YouTube", placeholder: "https://www.youtube.com/watch?v=…" },
                { clave: "titulo", etiqueta: "Título", placeholder: "Europe Tour 2025 · Alpes" },
              ]}
              iniciales={extras?.videos ?? []}
              carpeta={carpeta}
              textoAnadir="Añadir vídeo"
              vacio="Sin vídeos todavía."
            />
          </Tarjeta>
        </>
      )}

      {tipo === "tour" && (
        <Tarjeta titulo="Estilo de la ficha" ayuda="Colores y tipografías de la página del tour. Si cambias el fondo, ajusta aquí también los colores del texto. Cada bloque se puede personalizar por separado.">
          <EditorEstilo inicial={evento.estilo ?? null} titulo={evento.titulo ?? ""} />
        </Tarjeta>
      )}

      <Tarjeta titulo="Evento pasado" ayuda="Lo que se muestra en la ficha cuando el evento ya se ha celebrado. La foto destacada es la imagen principal (bloque Imágenes).">
        <div className="grid gap-4 md:grid-cols-2">
          <label className={ETIQ}>
            Crónica (artículo de News)
            <select name="cronica_post_id" defaultValue={evento.cronica_post_id ?? ""} className={CAMPO}>
              <option value="">Sin crónica</option>
              {extras?.cronicas.map((c) => (
                <option key={c.id} value={c.id}>{c.titulo} · {c.fecha}</option>
              ))}
            </select>
          </label>
          <label className={ETIQ}>
            Vídeo (YouTube, opcional)
            <input name="video_url" type="url" defaultValue={evento.video_url ?? ""} placeholder="https://www.youtube.com/watch?v=…" className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Carpeta de Google Drive (fotos y vídeos originales)
            <input name="drive_url" type="url" defaultValue={evento.drive_url ?? ""} placeholder="https://drive.google.com/drive/folders/…" className={CAMPO} />
            <span className="font-normal text-gris-oscuro">Sale en la app, en Club → Contenidos. Solo la ven los Miembros.</span>
          </label>
        </div>
        <p className="text-gris-oscuro">
          {extras?.galeria
            ? `Galería: ${extras.galeria.fotos} fotos${extras.galeria.enWix ? ` (${extras.galeria.enWix} aún se sirven desde Wix)` : ""}.`
            : "Sin galería. Las galerías se cargan desde Importar → Eventos pasados."}
        </p>
      </Tarjeta>

      <Bloque titulo="Plazas e inscripción">
        <div className="grid gap-5 md:grid-cols-3">
          <label className={ETIQ}>
            Plazas (coches)
            <input name="plazas_totales" type="number" min={0} defaultValue={evento.plazas_totales ?? ""} className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Abre la inscripción
            <input name="inscripcion_abre" type="datetime-local" defaultValue={evento.inscripcion_abre} className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Cierra la inscripción
            <input name="inscripcion_cierra" type="datetime-local" defaultValue={evento.inscripcion_cierra} className={CAMPO} />
          </label>
        </div>
        <label className="flex items-center gap-3 font-semibold">
          <input name="lista_espera" type="checkbox" defaultChecked={evento.lista_espera ?? true} className="h-5 w-5 accent-verde" />
          Lista de espera cuando se llene
        </label>
        <p className="text-[13px] text-gris-oscuro">Los tickets (precio, forma de pago, aprobación…) se gestionan en la tarjeta “Tickets”, al final de esta página.</p>
      </Bloque>

      <Bloque titulo="Solo para inscritos">
        <div className="grid gap-4 md:grid-cols-2">
          <label className={ETIQ}>
            Enlace al grupo de WhatsApp
            <input name="whatsapp_grupo_url" type="url" defaultValue={evento.whatsapp_grupo_url ?? ""} placeholder="https://chat.whatsapp.com/…" className={CAMPO} />
          </label>
          <label className={ETIQ}>
            Enlace al roadbook
            <input name="roadbook_url" type="url" defaultValue={evento.roadbook_url ?? ""} className={CAMPO} />
          </label>
        </div>
      </Bloque>

      <Bloque titulo="Publicación">
        <label className="flex items-center gap-3 font-semibold">
          <input name="publicado" type="checkbox" defaultChecked={evento.publicado ?? false} className="h-5 w-5 accent-verde" />
          Publicado (visible para los miembros en la app)
        </label>
        <label className="flex items-center gap-3 font-semibold">
          <input name="visible_en_web" type="checkbox" defaultChecked={evento.visible_en_web ?? true} className="h-5 w-5 accent-verde" />
          Visible también en la web pública
        </label>
        <label className={`${ETIQ} max-w-md`}>
          Dirección web (slug)
          <input name="slug" defaultValue={evento.slug ?? ""} placeholder="Se genera sola: nombre + año" className={CAMPO} />
        </label>
      </Bloque>

      <div className={BARRA_GUARDAR}>
        <button type="submit" disabled={guardando} className="h-9 rounded-full bg-verde px-5 font-bold text-blanco disabled:opacity-60">
          {guardando ? "Guardando…" : evento.id ? "Guardar cambios" : "Crear evento"}
        </button>
        {estado.ok && (
          <span role="status" className="font-semibold text-verde-texto">
            Guardado
          </span>
        )}
        {estado.error && (
          <span role="alert" className="font-semibold text-red-700">
            {estado.error}
          </span>
        )}
      </div>
    </form>
  );
}
