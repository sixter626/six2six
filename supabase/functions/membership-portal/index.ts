// Portal de Stripe del miembro: cambiar tarjeta, ver recibos o cancelar la renovación automática.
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

// Configuración del portal: se crea una vez (cancelar al final del periodo, cambiar tarjeta, recibos).
async function configuracion() {
  const { data } = await stripe.billingPortal.configurations.list({ active: true, limit: 10 });
  const propia = data.find((c) => c.metadata?.six2six === "1");
  if (propia) return propia.id;
  const c = await stripe.billingPortal.configurations.create({
    metadata: { six2six: "1" },
    business_profile: { headline: "SIX2SIX · Membership Anual" },
    features: {
      payment_method_update: { enabled: true },
      invoice_history: { enabled: true },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
    },
  });
  return c.id;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data: u } = await admin.auth.getUser(token);
    if (!u.user) return responder({ error: "sin_sesion" }, 401);
    const { origen } = await req.json().catch(() => ({ origen: "" }));
    const base = /^https:\/\/[a-z0-9.-]+$/i.test(origen ?? "") || origen?.startsWith("http://localhost") ? origen : "https://six2six-five.vercel.app";
    const { data: perfil } = await admin.from("perfiles").select("stripe_customer_id").eq("id", u.user.id).single();
    if (!perfil?.stripe_customer_id) return responder({ error: "sin_cliente" }, 400);
    const sesion = await stripe.billingPortal.sessions.create({
      customer: perfil.stripe_customer_id,
      configuration: await configuracion(),
      locale: "es",
      return_url: `${base}/app/perfil`,
    });
    return responder({ url: sesion.url });
  } catch (e) {
    console.error(e);
    return responder({ error: "stripe" }, 500);
  }
});
