import ExcelJS from "exceljs";
import { exigirEquipo } from "@/lib/equipo";
import { crearClienteServidor } from "@/lib/supabase/server";
import { emparejarCronica, galeriasWix, tipoProbable } from "@/lib/wix-galerias";
import { COLUMNAS } from "@/lib/hoja-eventos";

// Hoja de Excel prellenada con las 162 galerías de Wix y su crónica propuesta.
export async function GET() {
  await exigirEquipo();
  const supabase = await crearClienteServidor();
  const [galerias, { data: posts }] = await Promise.all([
    galeriasWix(),
    supabase.from("posts").select("id, slug, titulo, extracto, publicado_en").eq("ejemplo", false),
  ]);
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet("Eventos pasados", { views: [{ state: "frozen", ySplit: 1, xSplit: 2 }] });
  hoja.columns = COLUMNAS.map((c) => ({ header: c.titulo, key: c.clave, width: c.ancho }));
  galerias
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .forEach((g) => {
      const c = emparejarCronica(g, posts ?? []);
      hoja.addRow({
        wix_id: g.wix_id,
        titulo: g.titulo,
        tipo: tipoProbable(g.titulo),
        fecha_inicio: g.fecha,
        fecha_fin: "",
        lugar: "",
        resumen: "",
        cronica: c.post ? `/news/${c.post.slug}` : "",
        cronica_titulo: c.post?.titulo ?? "",
        confianza: c.post ? c.confianza : "",
        video: "",
        fotos: g.fotos.length,
        destacada: g.destacada ?? "",
        publicar: "sí",
      });
    });
  const cab = hoja.getRow(1);
  cab.font = { bold: true, color: { argb: "FFFFFFFF" } };
  cab.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B0B0C" } };
  cab.alignment = { vertical: "middle", wrapText: true };
  cab.height = 36;
  for (const k of ["wix_id", "cronica_titulo", "confianza", "fotos"]) {
    hoja.getColumn(k).font = { color: { argb: "FF5F6368" } };
  }
  hoja.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNAS.length } };
  const buffer = await libro.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="six2six-eventos-pasados.xlsx"',
    },
  });
}
