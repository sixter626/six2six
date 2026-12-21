import { crearClienteServidor } from "@/lib/supabase/server";

// Archivo .ics del evento para añadirlo al calendario del móvil.
const ics = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const limpio = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await crearClienteServidor();
  const { data: e } = await supabase.from("eventos").select("titulo, fecha_inicio, fecha_fin, lugar_salida").eq("slug", slug).maybeSingle();
  if (!e) return new Response("No encontrado", { status: 404 });
  const inicio = new Date(e.fecha_inicio);
  const fin = e.fecha_fin ? new Date(e.fecha_fin) : new Date(inicio.getTime() + 8 * 3600 * 1000);
  const url = new URL(`/app/eventos/${slug}`, request.url).toString();
  const cuerpo = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SIX2SIX//App de miembros//ES",
    "BEGIN:VEVENT",
    `UID:${slug}@six2six`,
    `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(inicio)}`,
    `DTEND:${ics(fin)}`,
    `SUMMARY:${limpio(`SIX2SIX · ${e.titulo}`)}`,
    e.lugar_salida ? `LOCATION:${limpio(e.lugar_salida)}` : "",
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
  return new Response(cuerpo, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${slug}.ics"` },
  });
}
