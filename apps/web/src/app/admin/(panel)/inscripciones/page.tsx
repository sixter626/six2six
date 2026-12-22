import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { TablaInscripciones, type FilaInscripcion } from "./tabla";

export const metadata = { title: "Inscripciones · Panel · SIX2SIX" };

// Eventos desde hace 3 meses (los anteriores ya no se gestionan)
const hace90dias = () => new Date(Date.now() - 90 * 864e5).toISOString();

export default async function Inscripciones({ searchParams }: { searchParams: Promise<{ evento?: string }> }) {
  const yo = await exigirEquipo();
  const { evento } = await searchParams;
  if (yo.rol !== "admin") {
    return (
      <div className="flex flex-col gap-2">
        <h1 className="titulo text-3xl">Inscripciones</h1>
        <p className="text-[13px] text-gris-oscuro">Solo los administradores pueden ver las inscripciones.</p>
      </div>
    );
  }
  const supabase = await crearClienteServidor();
  const [{ data: eventos }, { data }] = await Promise.all([
    supabase.from("eventos").select("id, titulo, fecha_inicio").gte("fecha_inicio", hace90dias()).order("fecha_inicio"),
    (() => {
      let q = supabase
        .from("inscripciones")
        .select(
          "id, estado, metodo_pago, importe_total, saldo_usado, acompanantes, posicion_espera, motivo_rechazo, created_at, pagada_en, eventos(id, titulo, fecha_inicio), tarifas_evento(nombre), perfiles!inscripciones_perfil_id_fkey(nombre, apellidos, email, telefono, numero_miembro), coches(marca, modelo), copilotos(nombre, apellidos, email, telefono), facturas(numero, holded_document_id, error_sync)",
        )
        .order("created_at", { ascending: false });
      if (evento) q = q.eq("evento_id", evento);
      return q;
    })(),
  ]);

  type Uno<T> = T | T[] | null;
  const uno = <T,>(x: Uno<T>) => (Array.isArray(x) ? x[0] : x) ?? null;
  const filas: FilaInscripcion[] = (data ?? []).map((i) => {
    const e = uno(i.eventos as Uno<{ id: string; titulo: string; fecha_inicio: string }>);
    const p = uno(i.perfiles as Uno<{ nombre: string; apellidos: string | null; email: string; telefono: string | null; numero_miembro: number | null }>);
    const c = uno(i.coches as Uno<{ marca: string; modelo: string }>);
    const t = uno(i.tarifas_evento as Uno<{ nombre: string }>);
    const fa = uno(i.facturas as Uno<{ numero: string | null; holded_document_id: string | null; error_sync: string | null }>);
    const cp = uno(i.copilotos as Uno<{ nombre: string; apellidos: string | null; email: string | null; telefono: string | null }>);
    return {
      id: i.id,
      estado: i.estado,
      metodo: i.metodo_pago,
      total: Number(i.importe_total),
      saldo: Number(i.saldo_usado),
      acompanantes: i.acompanantes,
      posicion: i.posicion_espera,
      motivo: i.motivo_rechazo,
      fecha: i.created_at,
      evento: e ? `${e.titulo} · ${new Date(e.fecha_inicio).getFullYear()}` : "",
      ticket: t?.nombre ?? "",
      miembro: p ? [p.nombre, p.apellidos].filter(Boolean).join(" ") : "",
      email: p?.email ?? "",
      telefono: p?.telefono ?? "",
      numero: p?.numero_miembro ?? null,
      coche: c ? `${c.marca} ${c.modelo}` : "",
      factura: fa ? (fa.holded_document_id ? `Factura ${fa.numero ?? ""}`.trim() : fa.error_sync ? "error" : "pendiente") : "",
      copiloto: cp ? [[cp.nombre, cp.apellidos].filter(Boolean).join(" "), cp.email, cp.telefono].filter(Boolean).join(" · ") : "",
    };
  });

  return (
    <div className="flex max-w-[1280px] flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="titulo text-3xl">Inscripciones</h1>
        <p className="text-[13px] text-gris-oscuro">
          Quién se ha inscrito a cada evento. Aquí se aprueban las solicitudes de plaza y se confirman los pagos por transferencia.
        </p>
      </div>
      <TablaInscripciones
        filas={filas}
        eventos={(eventos ?? []).map((e) => ({ id: e.id, titulo: `${e.titulo} · ${new Date(e.fecha_inicio).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}` }))}
        evento={evento ?? ""}
      />
    </div>
  );
}
