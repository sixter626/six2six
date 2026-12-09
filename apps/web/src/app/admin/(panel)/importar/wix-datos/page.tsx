import { exigirEquipo } from "@/lib/equipo";
import { crearClienteServidor } from "@/lib/supabase/server";
import { emparejarCronica, galeriasWix, tipoProbable } from "@/lib/wix-galerias";

// Resumen de las galerías de Wix con su crónica propuesta (para preparar la hoja de eventos pasados).
export default async function WixDatos() {
  await exigirEquipo();
  let salida: unknown;
  try {
    const supabase = await crearClienteServidor();
    const [galerias, { data: posts }] = await Promise.all([
      galeriasWix(),
      supabase.from("posts").select("id, slug, titulo, extracto, publicado_en").eq("ejemplo", false),
    ]);
    salida = galerias.map((g) => {
      const c = emparejarCronica(g, posts ?? []);
      return {
        wix_id: g.wix_id,
        titulo: g.titulo,
        anio: g.anio,
        fecha: g.fecha,
        fecha_origen: g.fecha_origen,
        tipo: tipoProbable(g.titulo),
        destacada: g.destacada?.replace("https://static.wixstatic.com/media/", "") ?? "",
        fotos: g.fotos.length,
        cronica_url_wix: g.cronica_url ?? "",
        cronica_slug: c.post?.slug ?? "",
        cronica_titulo: c.post?.titulo ?? "",
        confianza: c.confianza,
      };
    });
  } catch (e) {
    salida = { error: String(e) };
  }
  return <pre className="tarjeta overflow-auto text-xs whitespace-pre-wrap">{JSON.stringify(salida)}</pre>;
}
