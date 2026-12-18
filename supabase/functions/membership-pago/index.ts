// Crea la página de pago de Stripe para activar o renovar la Membership Anual.
// Alta (primera vez): matrícula = cuota del primer año + saldo para eventos.
// Renovación (Membership caducada): solo la cuota. En ambos casos se crea una
// suscripción anual que Stripe renueva sola; se cancela desde el portal.
import Stripe from "npm:stripe@17.7.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { httpClient: Stripe.createFetchHttpClient() });
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const responder = (cuerpo: unknown, estado = 200) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, "Content-Type": "application/json" } });

const centimos = (euros: number) => Math.round(Number(euros) * 100);

// Precio de Stripe identificado por su importe: si cambia el precio en Supabase, se crea uno nuevo.
async function precio(clave: string, nombre: string, importe: number, anual: boolean) {
  const lookup = `${clave}_${importe}`;
  const { data } = await stripe.prices.list({ lookup_keys: [lookup], active: true, limit: 1 });
  if (data[0]) return data[0].id;
  const p = await stripe.prices.create({
    currency: "eur",
    unit_amount: importe,
    tax_behavior: "inclusive",
    lookup_key: lookup,
    product_data: { name: nombre },
    ...(anual ? { recurring: { interval: "year" } } : {}),
  });
  return p.id;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data: u } = await admin.auth.getUser(token);
    if (!u.user) return responder({ error: "sin_sesion" }, 401);
    const { origen } = await req.json().catch(() => ({ origen: "" }));
    const base = /^https:\/\/[a-z0-9.-]+$/i.test(origen ?? "") || origen?.startsWith("http://localhost") ? origen : "https://six2six-five.vercel.app";

    const { data: perfil } = await admin
      .from("perfiles")
      .select("id, email, nombre, apellidos, estado, nivel, stripe_customer_id")
      .eq("id", u.user.id)
      .single();
    if (!perfil) return responder({ error: "sin_perfil" }, 404);
    if (perfil.nivel !== "sixter") return responder({ error: "nivel_sin_pago" }, 400);
    if (!["invitado", "caducado", "baja"].includes(perfil.estado)) return responder({ error: "ya_activo" }, 400);

    const [{ data: precios }, { count: pagadas }, { count: fiscales }] = await Promise.all([
      admin.from("precios_membership").select("cuota_anual, matricula").eq("nivel", "sixter").single(),
      admin.from("memberships").select("id", { count: "exact", head: true }).eq("perfil_id", perfil.id).eq("estado", "pagado"),
      admin.from("datos_facturacion").select("id", { count: "exact", head: true }).eq("perfil_id", perfil.id),
    ]);
    if (!precios) return responder({ error: "sin_precio" }, 500);
    if (!fiscales) return responder({ error: "sin_datos_fiscales" }, 400);

    let cliente = perfil.stripe_customer_id as string | null;
    if (!cliente) {
      const c = await stripe.customers.create({
        email: perfil.email,
        name: [perfil.nombre, perfil.apellidos].filter(Boolean).join(" "),
        metadata: { perfil_id: perfil.id },
      });
      cliente = c.id;
      await admin.from("perfiles").update({ stripe_customer_id: cliente }).eq("id", perfil.id);
    }

    const primera = !pagadas;
    const cuota = centimos(precios.cuota_anual);
    const saldo = centimos(precios.matricula) - cuota;
    const lineas: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      { price: await precio("membership_sixter", "Membership Anual Sixter", cuota, true), quantity: 1 },
    ];
    if (primera && saldo > 0) lineas.push({ price: await precio("matricula_saldo", "Matrícula · saldo para eventos", saldo, false), quantity: 1 });

    const sesion = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: cliente,
      client_reference_id: perfil.id,
      line_items: lineas,
      locale: "es",
      metadata: { perfil_id: perfil.id, primera: String(primera) },
      subscription_data: { metadata: { perfil_id: perfil.id } },
      success_url: `${base}/app/estado?pago=ok`,
      cancel_url: `${base}/app/estado`,
    });
    return responder({ url: sesion.url });
  } catch (e) {
    console.error(e);
    return responder({ error: "stripe" }, 500);
  }
});
