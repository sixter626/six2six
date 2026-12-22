// Conector "SIX2SIX" para Event Control (MCP por HTTP, sin estado).
// Event Control lo llama con la conexión de quien lo tiene abierto en claude.ai:
//  · sincronizar_eventos  → guarda la lista de eventos de Event Control (para el selector del panel).
//  · eventos_vinculados   → qué evento de la web/app está enlazado con cada evento de Event Control.
//  · inscritos_app        → las inscripciones de la app del evento enlazado, con su estado.
// Seguridad: la dirección lleva una clave larga (tabla conector_event_control, solo la ven los admins).
// Se despliega SIN verificación JWT.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

function claveServicio(): string {
  try {
    const j = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}") as Record<string, string>;
    const k = j.default ?? Object.values(j)[0];
    if (k) return k;
  } catch {
    // sin claves nuevas
  }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
}
const admin = createClient(Deno.env.get("SUPABASE_URL")!, claveServicio(), { auth: { persistSession: false, autoRefreshToken: false } });

let tokenCache: { v: string; t: number } | null = null;
async function tokenValido(t: string) {
  if (!t || t.length < 32) return false;
  if (!tokenCache || Date.now() - tokenCache.t > 60_000) {
    const { data } = await admin.from("conector_event_control").select("token").eq("id", 1).single();
    tokenCache = { v: data?.token ?? "", t: Date.now() };
  }
  // comparación en tiempo constante
  const a = new TextEncoder().encode(t), b = new TextEncoder().encode(tokenCache.v);
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

// deno-lint-ignore no-explicit-any
type Fila = Record<string, any>;
const uno = (x: unknown): Fila | null => (Array.isArray(x) ? (x[0] ?? null) : (x as Fila | null));

const HERRAMIENTAS = [
  {
    name: "sincronizar_eventos",
    description: "Guarda en SIX2SIX la lista de eventos de Event Control (id, nombre, código, mes, coches), para poder vincularlos desde el panel de la web.",
    inputSchema: {
      type: "object",
      properties: {
        eventos: {
          type: "array",
          items: {
            type: "object",
            properties: { id: { type: "string" }, nombre: { type: "string" }, codigo: { type: "string" }, mes: { type: "string" }, coches: { type: "number" } },
            required: ["id", "nombre"],
          },
        },
      },
      required: ["eventos"],
    },
    annotations: { readOnlyHint: false, idempotentHint: true },
  },
  {
    name: "eventos_vinculados",
    description: "Lista los eventos de la web/app SIX2SIX que están vinculados a un evento de Event Control.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
  },
  {
    name: "inscritos_app",
    description: "Inscripciones hechas en la app SIX2SIX para el evento vinculado a un evento de Event Control: Miembro, contacto, ticket, estado, importes, coche, copiloto y datos de facturación.",
    inputSchema: { type: "object", properties: { event_control_id: { type: "string" } }, required: ["event_control_id"] },
    annotations: { readOnlyHint: true },
  },
];

async function sincronizarEventos(args: { eventos?: { id: string; nombre: string; codigo?: string; mes?: string; coches?: number }[] }) {
  const filas = (args.eventos ?? [])
    .filter((e) => e && typeof e.id === "string" && e.id && typeof e.nombre === "string")
    .slice(0, 500)
    .map((e) => ({
      id: e.id.slice(0, 64),
      nombre: e.nombre.slice(0, 200),
      codigo: e.codigo ? String(e.codigo).slice(0, 20) : null,
      mes: e.mes && /^\d{4}-\d{2}$/.test(e.mes) ? e.mes : null,
      coches: Number.isFinite(Number(e.coches)) ? Math.round(Number(e.coches)) : null,
      actualizado_en: new Date().toISOString(),
    }));
  if (filas.length) {
    const { error } = await admin.from("event_control_eventos").upsert(filas, { onConflict: "id" });
    if (error) throw error;
  }
  return { guardados: filas.length };
}

async function eventosVinculados() {
  const { data, error } = await admin.from("eventos").select("id, slug, titulo, fecha_inicio, event_control_id").not("event_control_id", "is", null).order("fecha_inicio");
  if (error) throw error;
  return { eventos: data };
}

async function inscritosApp(args: { event_control_id?: string }) {
  const ec = String(args.event_control_id ?? "");
  if (!ec) throw new Error("Falta event_control_id");
  const { data: evs, error: e1 } = await admin.from("eventos").select("id, slug, titulo, fecha_inicio").eq("event_control_id", ec);
  if (e1) throw e1;
  if (!evs?.length) return { vinculado: false, eventos: [], inscritos: [] };
  const { data, error } = await admin
    .from("inscripciones")
    .select(
      "id, evento_id, estado, metodo_pago, acompanantes, importe_total, saldo_usado, posicion_espera, motivo_rechazo, created_at, pagada_en, " +
        "perfiles!inscripciones_perfil_id_fkey(id, nombre, apellidos, apodo, email, telefono, poblacion, numero_miembro), " +
        "tarifas_evento(nombre, iva, iva_porcentaje), coches(id, marca, modelo, anio, color, coches_privado(matricula)), " +
        "copilotos(nombre, apellidos, email, telefono), datos_facturacion(tipo, nombre_fiscal, nif, direccion, codigo_postal, ciudad, provincia, pais), " +
        "facturas(numero, emitida_en, holded_document_id, tipo)",
    )
    .in("evento_id", evs.map((e) => e.id))
    .order("created_at");
  if (error) throw error;
  const inscritos = ((data ?? []) as unknown as Fila[]).map((r) => {
    const p: Fila = uno(r.perfiles) ?? {};
    const t: Fila = uno(r.tarifas_evento) ?? {};
    const c = uno(r.coches);
    const cp = uno(r.copilotos);
    const f = uno(r.datos_facturacion);
    const iva = t.iva === "exento" ? 0 : Number(t.iva_porcentaje ?? 21);
    const total = Number(r.importe_total ?? 0);
    return {
      id: r.id,
      evento_app: (evs.find((e) => e.id === r.evento_id) ?? {}).titulo ?? "",
      estado: r.estado,
      metodo_pago: r.metodo_pago ?? null,
      creada: r.created_at,
      pagada_en: r.pagada_en ?? null,
      posicion_espera: r.posicion_espera ?? null,
      motivo_rechazo: r.motivo_rechazo ?? null,
      ticket: t.nombre ?? "",
      iva_porcentaje: iva,
      importe_total: total,
      importe_sin_iva: Math.round((total / (1 + iva / 100)) * 100) / 100,
      saldo_usado: Number(r.saldo_usado ?? 0),
      acompanantes: Number(r.acompanantes ?? 0),
      miembro: {
        id: p.id,
        nombre: p.nombre ?? "",
        apellidos: p.apellidos ?? "",
        apodo: p.apodo ?? null,
        email: p.email ?? "",
        telefono: p.telefono ?? null,
        poblacion: p.poblacion ?? null,
        numero_miembro: p.numero_miembro ?? null,
      },
      coche: c ? { marca: c.marca, modelo: c.modelo, anio: c.anio ?? null, color: c.color ?? null, matricula: uno(c.coches_privado)?.matricula ?? null } : null,
      copiloto: cp ? { nombre: cp.nombre, apellidos: cp.apellidos ?? "", email: cp.email ?? null, telefono: cp.telefono ?? null } : null,
      factura_holded: (() => {
        const fa = ((r.facturas ?? []) as Fila[]).find((x) => x.tipo === "ordinaria" && x.holded_document_id && x.numero && x.numero !== "BORRADOR");
        return fa ? { numero: fa.numero, fecha: String(fa.emitida_en ?? "").slice(0, 10) } : null;
      })(),
      facturacion: f
        ? { tipo: f.tipo, nombre: f.nombre_fiscal, nif: f.nif, direccion: [f.direccion, f.codigo_postal, f.ciudad, f.provincia, f.pais].filter(Boolean).join(", ") }
        : null,
    };
  });
  return { vinculado: true, eventos: evs, inscritos };
}

const rpc = (id: unknown, result: unknown) => ({ jsonrpc: "2.0", id, result });
const rpcError = (id: unknown, code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });

async function atender(m: { id?: unknown; method?: string; params?: Record<string, unknown> }) {
  const id = m.id ?? null;
  switch (m.method) {
    case "initialize":
      return rpc(id, {
        protocolVersion: (m.params?.protocolVersion as string) ?? "2025-06-18",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "SIX2SIX", version: "1.0.0" },
        instructions: "Inscripciones de la web/app SIX2SIX para Event Control.",
      });
    case "ping":
      return rpc(id, {});
    case "tools/list":
      return rpc(id, { tools: HERRAMIENTAS });
    case "tools/call": {
      const nombre = m.params?.name as string;
      const args = (m.params?.arguments ?? {}) as Record<string, unknown>;
      try {
        const r =
          nombre === "sincronizar_eventos"
            ? await sincronizarEventos(args as never)
            : nombre === "eventos_vinculados"
              ? await eventosVinculados()
              : nombre === "inscritos_app"
                ? await inscritosApp(args as never)
                : null;
        if (r === null) return rpcError(id, -32602, `Herramienta desconocida: ${nombre}`);
        return rpc(id, { content: [{ type: "text", text: JSON.stringify(r) }], structuredContent: r });
      } catch (e) {
        console.error(nombre, e);
        return rpc(id, { content: [{ type: "text", text: `Error: ${String((e as Error)?.message ?? e).slice(0, 300)}` }], isError: true });
      }
    }
    default:
      return id === null ? null : rpcError(id, -32601, `Método no soportado: ${m.method}`);
  }
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const token = url.pathname.split("/").filter(Boolean).pop() ?? "";
  if (!(await tokenValido(token)) && !(await tokenValido(url.searchParams.get("k") ?? ""))) return new Response("No autorizado", { status: 401 });
  if (req.method === "GET" || req.method === "DELETE") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (req.method !== "POST") return new Response(null, { status: 405 });

  let cuerpo: unknown;
  try {
    cuerpo = await req.json();
  } catch {
    return Response.json(rpcError(null, -32700, "JSON no válido"), { status: 400 });
  }
  const lote = Array.isArray(cuerpo) ? cuerpo : [cuerpo];
  const respuestas = (await Promise.all(lote.map((m) => atender(m as never)))).filter(Boolean);
  if (!respuestas.length) return new Response(null, { status: 202 });
  return Response.json(Array.isArray(cuerpo) ? respuestas : respuestas[0]);
});
