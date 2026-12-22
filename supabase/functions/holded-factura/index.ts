// Facturas en Holded. Dos usos:
//  · POST { origen: "membership" | "inscripcion", id }  → crea (una sola vez) la factura del pago en Holded,
//    con los datos fiscales que eligió el Miembro, la marca como cobrada y la guarda en la tabla facturas.
//    La llaman el webhook de Stripe (clave de servicio) y el panel (un admin, p. ej. al recibir una transferencia).
//  · GET ?factura=<id>  → devuelve el PDF de Holded a su dueño (o a un admin).
// La clave de Holded vive en el secret HOLDED_API_KEY: nunca sale de aquí.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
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
const CLAVE = claveServicio();
const admin = createClient(URL_SB, CLAVE, { auth: { persistSession: false, autoRefreshToken: false } });
const HOLDED = "https://api.holded.com/api/invoicing/v1";
// Con Stripe en modo de prueba, la factura se queda en borrador en Holded: no gasta número de la serie.
const PRUEBA = (Deno.env.get("STRIPE_SECRET_KEY") ?? "").startsWith("sk_test");

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const responder = (cuerpo: unknown, estado = 200) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, "Content-Type": "application/json" } });

async function holded(ruta: string, metodo = "GET", cuerpo?: unknown) {
  const r = await fetch(`${HOLDED}${ruta}`, {
    method: metodo,
    headers: { key: Deno.env.get("HOLDED_API_KEY") ?? "", "Content-Type": "application/json", Accept: "application/json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await r.text();
  let j: Record<string, unknown> = {};
  try {
    j = JSON.parse(texto);
  } catch {
    // respuesta no JSON
  }
  if (!r.ok || j.status === 0) throw new Error(`Holded ${metodo} ${ruta}: ${r.status} ${texto.slice(0, 300)}`);
  return j;
}

// ¿Quién llama? La clave de servicio (webhook) o un usuario con sesión.
async function quien(req: Request): Promise<{ servicio: boolean; uid: string | null; esAdmin: boolean }> {
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
  if (token && token === CLAVE) return { servicio: true, uid: null, esAdmin: true };
  const { data } = await admin.auth.getUser(token);
  if (!data.user) return { servicio: false, uid: null, esAdmin: false };
  const { data: p } = await admin.from("perfiles").select("rol").eq("id", data.user.id).maybeSingle();
  return { servicio: false, uid: data.user.id, esAdmin: p?.rol === "admin" };
}

type Fiscal = {
  id: string;
  tipo: string;
  nombre_fiscal: string;
  nif: string;
  direccion: string;
  codigo_postal: string;
  ciudad: string;
  provincia: string | null;
  pais: string;
  email_factura: string | null;
  holded_contact_id: string | null;
};

// Contacto en Holded: el de sus datos fiscales (se crea la primera vez) o, sin datos fiscales, uno con su nombre.
async function contacto(perfil: { id: string; email: string; nombre: string; apellidos: string | null; holded_contact_id?: string | null }, f: Fiscal | null) {
  if (f?.holded_contact_id) return f.holded_contact_id;
  if (f) {
    const c = await holded("/contacts", "POST", {
      name: f.nombre_fiscal,
      code: f.nif,
      email: f.email_factura ?? perfil.email,
      type: "client",
      isperson: f.tipo !== "empresa",
      billAddress: { address: f.direccion, city: f.ciudad, postalCode: f.codigo_postal, province: f.provincia ?? "", country: f.pais || "ES" },
      CustomId: perfil.id,
    });
    await admin.from("datos_facturacion").update({ holded_contact_id: c.id }).eq("id", f.id);
    return c.id as string;
  }
  const c = await holded("/contacts", "POST", {
    name: [perfil.nombre, perfil.apellidos].filter(Boolean).join(" ") || perfil.email,
    email: perfil.email,
    type: "client",
    isperson: true,
    CustomId: perfil.id,
  });
  return c.id as string;
}

const base = (total: number, iva: number) => Math.round((total / (1 + iva / 100)) * 10000) / 10000;

async function facturar(origen: "membership" | "inscripcion", id: string) {
  // Ya facturado: no se repite (Stripe puede avisar dos veces).
  const col = origen === "membership" ? "membership_id" : "inscripcion_id";
  const { data: previa } = await admin.from("facturas").select("id, holded_document_id, error_sync").eq(col, id).eq("tipo", "ordinaria").maybeSingle();
  if (previa?.holded_document_id) return { factura: previa.id, ya: true };

  let perfilId: string, fiscalId: string | null, total: number, iva: number, concepto: string, fecha: string;
  let nota = "Pagado con tarjeta a través de Stripe.";
  if (origen === "membership") {
    const { data: m } = await admin.from("memberships").select("perfil_id, importe, estado, datos_facturacion_id, pagada_en, periodo_inicio, periodo_fin").eq("id", id).single();
    if (!m || m.estado !== "pagado") throw new Error("Membership no pagada");
    // En la matrícula, además de la cuota se cobró el saldo para eventos (movimientos_saldo).
    const { data: saldos } = await admin.from("movimientos_saldo").select("importe").eq("membership_id", id).gt("importe", 0);
    const saldo = (saldos ?? []).reduce((a, x) => a + Number(x.importe), 0);
    perfilId = m.perfil_id;
    fiscalId = m.datos_facturacion_id;
    total = Math.round((Number(m.importe) + saldo) * 100) / 100;
    iva = 21;
    concepto = saldo > 0
      ? `Matrícula SIX2SIX: Membership Anual Sixter (${m.periodo_inicio} a ${m.periodo_fin}) y ${saldo.toFixed(2)} € de saldo para eventos`
      : `Membership Anual Sixter (${m.periodo_inicio} a ${m.periodo_fin})`;
    fecha = m.pagada_en ?? new Date().toISOString();
  } else {
    const { data: i } = await admin
      .from("inscripciones")
      .select("perfil_id, estado, metodo_pago, importe_total, saldo_usado, datos_facturacion_id, pagada_en, eventos(titulo, fecha_inicio), tarifas_evento(nombre, iva, iva_porcentaje)")
      .eq("id", id)
      .single();
    if (!i || i.estado !== "pagada") throw new Error("Inscripción no pagada");
    const ev = (Array.isArray(i.eventos) ? i.eventos[0] : i.eventos) as { titulo: string; fecha_inicio: string } | null;
    const t = (Array.isArray(i.tarifas_evento) ? i.tarifas_evento[0] : i.tarifas_evento) as { nombre: string; iva: string; iva_porcentaje: number } | null;
    perfilId = i.perfil_id;
    fiscalId = i.datos_facturacion_id;
    if (i.metodo_pago === "transferencia") nota = "Pagado por transferencia bancaria.";
    // Solo se factura lo cobrado ahora: lo pagado con saldo ya se facturó con la matrícula.
    total = Math.round((Number(i.importe_total) - Number(i.saldo_usado ?? 0)) * 100) / 100;
    iva = t?.iva === "exento" ? 0 : Number(t?.iva_porcentaje ?? 21);
    concepto = `${ev?.titulo ?? "Evento"}${ev ? ` (${ev.fecha_inicio.slice(0, 10)})` : ""} · ${t?.nombre ?? "Inscripción"}${Number(i.saldo_usado) > 0 ? ` · ${Number(i.saldo_usado).toFixed(2)} € pagados con saldo` : ""}`;
    fecha = i.pagada_en ?? new Date().toISOString();
  }
  if (total <= 0) return { factura: null, sin_importe: true };

  const { data: perfil } = await admin.from("perfiles").select("id, email, nombre, apellidos").eq("id", perfilId).single();
  if (!fiscalId) {
    const { data: d } = await admin.from("datos_facturacion").select("id").eq("perfil_id", perfilId).order("predeterminado", { ascending: false }).order("created_at", { ascending: false }).limit(1).maybeSingle();
    fiscalId = d?.id ?? null;
  }
  const { data: fiscal } = fiscalId ? await admin.from("datos_facturacion").select("*").eq("id", fiscalId).single() : { data: null };

  // Fila en facturas primero, para dejar constancia si Holded falla.
  const fila = previa?.id
    ? previa.id
    : (
        await admin
          .from("facturas")
          .insert({
            perfil_id: perfilId,
            origen,
            [col]: id,
            datos_facturacion_id: fiscalId,
            importe: total,
          })
          .select("id")
          .single()
      ).data!.id;

  try {
    const contactId = await contacto(perfil!, fiscal as Fiscal | null);
    const unix = Math.floor(new Date(fecha).getTime() / 1000);
    const doc = await holded("/documents/invoice", "POST", {
      contactId,
      date: unix,
      currency: "eur",
      approveDoc: !PRUEBA,
      items: [{ name: concepto, units: 1, subtotal: base(total, iva), tax: iva }],
      notes: PRUEBA ? `PRUEBA (Stripe en modo de prueba). ${nota}` : nota,
    });
    const docId = doc.id as string;
    if (!PRUEBA) await holded(`/documents/invoice/${docId}/pay`, "POST", { date: unix, amount: total });
    const detalle = await holded(`/documents/invoice/${docId}`);
    await admin
      .from("facturas")
      .update({ holded_document_id: docId, numero: PRUEBA ? "BORRADOR" : ((detalle.docNumber as string) ?? (doc.invoiceNum as string) ?? null), emitida_en: new Date(unix * 1000).toISOString(), error_sync: null })
      .eq("id", fila);
    return { factura: fila, holded: docId };
  } catch (e) {
    await admin.from("facturas").update({ error_sync: String(e).slice(0, 500) }).eq("id", fila);
    throw e;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const yo = await quien(req);
    if (!yo.servicio && !yo.uid) return responder({ error: "sin_sesion" }, 401);

    if (req.method === "GET") {
      const id = new URL(req.url).searchParams.get("factura") ?? "";
      const { data: f } = await admin.from("facturas").select("perfil_id, holded_document_id, numero").eq("id", id).maybeSingle();
      if (!f || (!yo.esAdmin && f.perfil_id !== yo.uid)) return responder({ error: "no_encontrada" }, 404);
      if (!f.holded_document_id) return responder({ error: "pendiente" }, 409);
      const pdf = await holded(`/documents/invoice/${f.holded_document_id}/pdf`);
      const bytes = Uint8Array.from(atob(String(pdf.data)), (c) => c.charCodeAt(0));
      return new Response(bytes, {
        headers: { ...CORS, "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="Factura ${f.numero ?? ""}.pdf"` },
      });
    }

    if (!yo.esAdmin) return responder({ error: "no_autorizado" }, 403);
    const { origen, id } = await req.json();
    if (!["membership", "inscripcion"].includes(origen) || !id) return responder({ error: "datos" }, 400);
    return responder(await facturar(origen, id));
  } catch (e) {
    console.error(e);
    return responder({ error: String(e).slice(0, 300) }, 500);
  }
});
