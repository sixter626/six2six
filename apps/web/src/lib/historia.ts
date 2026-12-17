import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { clientePublico } from "@/lib/supabase/publico";
import { CAPITULOS, CIFRAS_INICIALES } from "@/app/historia/capitulos";

// Historia: capítulos y cifras. Se editan en el panel (Historia) y viven en Supabase
// (historia_capitulos, historia_cifras). Mientras no se haya guardado nada, sale el contenido inicial.

export type Capitulo = { anio: string; titulo: string; texto: string; hitos: string[]; foto: string | null; destacado: boolean };
export type CifraHistoria = { valor: string; etiqueta: string };

export const CAPITULOS_INICIALES: Capitulo[] = CAPITULOS.map((c) => ({
  anio: c.anio,
  titulo: c.titulo,
  texto: c.texto,
  hitos: c.hitos,
  foto: c.foto ?? null,
  destacado: c.destacado,
}));

export async function historiaWeb(): Promise<{ capitulos: Capitulo[]; cifras: CifraHistoria[] }> {
  "use cache";
  cacheTag("historia");
  cacheLife("hours");
  const db = clientePublico();
  const [{ data: caps }, { data: cifras }] = await Promise.all([
    db.from("historia_capitulos").select("anio, titulo, texto, hitos, foto_url, destacado").order("orden"),
    db.from("historia_cifras").select("valor, etiqueta").order("orden"),
  ]);
  return {
    capitulos: caps?.length
      ? caps.map((c) => ({ anio: c.anio, titulo: c.titulo, texto: c.texto ?? "", hitos: c.hitos ?? [], foto: c.foto_url, destacado: c.destacado }))
      : CAPITULOS_INICIALES,
    cifras: cifras?.length ? cifras : CIFRAS_INICIALES,
  };
}

/** Las fotos que aún vienen de Wix se piden al tamaño en que se muestran. */
export function fotoHistoria(url: string, ancho: number, alto: number) {
  const id = url.includes("static.wixstatic.com/media/") ? url.split("/media/")[1] : null;
  return id ? `${url}/v1/fill/w_${ancho},h_${alto},al_c,q_80,enc_auto/${id}` : url;
}
