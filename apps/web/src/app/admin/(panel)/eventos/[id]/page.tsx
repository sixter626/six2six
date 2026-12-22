import Link from "next/link";
import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { isoALocal } from "@/lib/fechas";
import { FormularioEvento } from "../formulario";
import { borrarEvento } from "../acciones";
import { TicketsEvento } from "../tickets";
import { EventControlEvento } from "../event-control";

export default async function EditarEvento({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ creado?: string }>;
}) {
  const [{ id }, { creado }] = await Promise.all([params, searchParams]);
  const supabase = await crearClienteServidor();
  const { data: e } = await supabase.from("eventos").select("*").eq("id", id).maybeSingle();
  if (!e) notFound();
  const [{ data: posts }, galeria, { data: highlights }, { data: cifras }, { data: etapas }, { data: hoteles }, { data: videos }] = await Promise.all([
    supabase.from("posts").select("id, titulo, publicado_en").not("publicado_en", "is", null).order("publicado_en", { ascending: false }),
    e.galeria_id
      ? Promise.all([
          supabase.from("fotos").select("id", { count: "exact", head: true }).eq("galeria_id", e.galeria_id),
          supabase.from("fotos").select("id", { count: "exact", head: true }).eq("galeria_id", e.galeria_id).like("storage_path", "http%"),
        ]).then(([a, b]) => ({ fotos: a.count ?? 0, enWix: b.count ?? 0 }))
      : Promise.resolve(null),
    supabase.from("evento_highlights").select("etiqueta, titulo, foto_url").eq("evento_id", id).order("orden"),
    supabase.from("evento_cifras").select("valor, etiqueta").eq("evento_id", id).order("orden"),
    supabase.from("evento_etapas").select("dia, origen, destino, km").eq("evento_id", id).order("orden"),
    supabase.from("evento_hoteles").select("nombre, ciudad, texto, foto_url, web_url").eq("evento_id", id).order("orden"),
    supabase.from("evento_videos").select("url, titulo").eq("evento_id", id).order("orden"),
  ]);
  const [{ data: tarifas }, { data: vendidos }, { data: banco }, { data: ecEventos }, { data: ecUsados }, { data: conector }] = await Promise.all([
    supabase.from("tarifas_evento").select("*").eq("evento_id", id).order("orden").order("precio"),
    supabase.from("tickets_vendidos").select("tarifa_id, ocupados").eq("evento_id", id),
    supabase.from("datos_transferencia").select("titular, iban, banco, nota").eq("id", 1).maybeSingle(),
    supabase.from("event_control_eventos").select("id, nombre, codigo, mes").order("mes", { nullsFirst: false }).order("nombre"),
    supabase.from("eventos").select("titulo, event_control_id").not("event_control_id", "is", null).neq("id", id),
    supabase.from("conector_event_control").select("token").eq("id", 1).maybeSingle(),
  ]);
  const ocupados = new Map((vendidos ?? []).map((v) => [v.tarifa_id as string, Number(v.ocupados)]));
  // Las listas viajan al formulario como texto
  const aTexto = (filas: Record<string, unknown>[] | null) => (filas ?? []).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v == null ? "" : String(v)])));
  const extras = {
    cronicas: (posts ?? []).map((p) => ({ id: p.id, titulo: p.titulo, fecha: (p.publicado_en ?? "").slice(0, 10) })),
    galeria,
    highlights: (highlights ?? []).map((h) => ({ etiqueta: h.etiqueta ?? "", titulo: h.titulo, foto_url: h.foto_url ?? "" })),
    cifras: aTexto(cifras),
    etapas: aTexto(etapas),
    hoteles: aTexto(hoteles),
    videos: aTexto(videos),
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link href="/admin/eventos" className="text-[13px] font-semibold text-gris-oscuro hover:underline">
            ← Eventos
          </Link>
          <h1 className="titulo text-2xl">{e.titulo}</h1>
        </div>
        <form action={borrarEvento}>
          <input type="hidden" name="id" value={e.id} />
          <button type="submit" className="rounded-full border border-linea px-5 py-2 text-[13px] font-semibold text-gris-oscuro hover:border-red-700 hover:text-red-700">
            Borrar evento
          </button>
        </form>
      </div>
      {creado && (
        <p role="status" className="border border-linea bg-superficie p-4 font-semibold">
          Evento creado. Sigue completándolo y guarda cuando quieras.
        </p>
      )}
      <FormularioEvento extras={extras}
        evento={{
          ...e,
          fecha_inicio: isoALocal(e.fecha_inicio),
          fecha_fin: isoALocal(e.fecha_fin),
          inscripcion_abre: isoALocal(e.inscripcion_abre),
          inscripcion_cierra: isoALocal(e.inscripcion_cierra),
        }}
      />
      <TicketsEvento
        evento={e.id}
        tickets={(tarifas ?? []).map((t) => ({
          id: t.id,
          nombre: t.nombre,
          descripcion: t.descripcion,
          precio: Number(t.precio),
          iva: t.iva,
          iva_porcentaje: Number(t.iva_porcentaje),
          plazas: t.plazas,
          venta_inicio: isoALocal(t.venta_inicio),
          venta_fin: isoALocal(t.venta_fin),
          pago_tarjeta: t.pago_tarjeta,
          pago_transferencia: t.pago_transferencia,
          requiere_aprobacion: t.requiere_aprobacion,
          con_coche: t.con_coche,
          activo: t.activo,
          ocupados: ocupados.get(t.id) ?? 0,
        }))}
        transferencia={{ titular: banco?.titular ?? "", iban: banco?.iban ?? "", banco: banco?.banco ?? "", nota: banco?.nota ?? "" }}
      />
      <EventControlEvento
        evento={e.id}
        actual={e.event_control_id ?? null}
        opciones={(ecEventos ?? []).map((o) => ({ ...o, usadoPor: (ecUsados ?? []).find((u) => u.event_control_id === o.id)?.titulo ?? null }))}
        conector={conector?.token ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/event-control-mcp/${conector.token}` : null}
      />
    </div>
  );
}
