import "server-only";

/** Columnas de la hoja de eventos pasados (mismo orden al descargar y al subir). */
export const COLUMNAS = [
  { clave: "wix_id", titulo: "ID Wix (no tocar)", ancho: 14 },
  { clave: "titulo", titulo: "Título", ancho: 32 },
  { clave: "tipo", titulo: "Tipo (ruta, tour, trackday, gala, otro)", ancho: 14 },
  { clave: "fecha_inicio", titulo: "Fecha inicio (AAAA-MM-DD)", ancho: 14 },
  { clave: "fecha_fin", titulo: "Fecha fin (AAAA-MM-DD)", ancho: 14 },
  { clave: "lugar", titulo: "Lugar", ancho: 20 },
  { clave: "resumen", titulo: "Resumen (1-2 frases)", ancho: 40 },
  { clave: "cronica", titulo: "Crónica (dirección del artículo)", ancho: 40 },
  { clave: "cronica_titulo", titulo: "Crónica encontrada (informativo)", ancho: 40 },
  { clave: "confianza", titulo: "Confianza crónica %", ancho: 10 },
  { clave: "video", titulo: "Vídeo YouTube (opcional)", ancho: 30 },
  { clave: "fotos", titulo: "Fotos en la galería", ancho: 10 },
  { clave: "destacada", titulo: "Foto destacada", ancho: 30 },
  { clave: "publicar", titulo: "Publicar (sí/no)", ancho: 10 },
] as const;

export type FilaHoja = {
  wix_id: string;
  titulo: string;
  tipo: string;
  fecha_inicio: string;
  fecha_fin: string;
  lugar: string;
  resumen: string;
  cronica: string;
  video: string;
  destacada: string;
  publicar: boolean;
};
