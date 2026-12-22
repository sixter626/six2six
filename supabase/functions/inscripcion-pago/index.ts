// Inscripción a un evento desde la app. La regla de negocio está en Supabase (preparar_inscripcion):
// valida tarifa, coche, plazas y saldo. Aquí solo se abre el pago de Stripe por lo que falte tras el saldo.
// Si no quedan plazas pasa a lista de espera; si el ticket requiere aprobación queda "solicitada";
// si paga por transferencia, queda reservada: en ningún caso se cobra aquí.
import Stripe from "npm:stripe@17.7.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", { httpClient: Stripe.createFetchHttpClient() });
const URL_SB = Deno.env.get("SUPABASE_URL")!;
// Clave de servicio: la nueva (SUPABASE_SECRET_KEYS) si existe; si no, la antigua service_role.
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
const admin = createClient(URL_SB, claveServicio(), { auth: { persistSession: false, autoRefreshToken: false } });

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const responder = (cuerpo: unknown, estado = 200) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const { data: u } = await admin.auth.getUser(auth.replace("Bearer ", ""));
    if (!u.user) return responder({ error: "sin_sesion" }, 401);
    const cuerpo = await req.json();
    const origen: string = cuerpo.origen ?? "";
    const base = /^https:\/\/[a-z0-9.-]+$/i.test(origen) || origen.startsWith("http://localhost") ? origen : "https://six2six-five.vercel.app";

    // Con la sesión del miembro, para que la función SQL sepa quién es
    const yo = createClient(URL_SB, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: r, error } = await yo.rpc("preparar_inscripcion", {
      p_evento: cuerpo.evento,
      p_tarifa: cuerpo.tarifa,
      p_acompanantes: cuerpo.acompanantes ?? 0,
      p_coche: cuerpo.coche ?? null,
      p_fiscal: cuerpo.fiscal ?? null,
      p_usar_saldo: cuerpo.usar_saldo !== false,
      p_metodo: cuerpo.metodo ?? null,
    });
    if (error) return responder({ error: error.message }, 400);

    const confirmado = `${base}/app/eventos/${r.slug}/confirmado`;
    if (r.estado !== "pendiente_pago" && r.estado !== "oferta") return responder({ url: confirmado });
    if (Number(r.a_pagar) <= 0 || r.metodo === "transferencia") return responder({ url: confirmado });

    const { data: perfil, error: errPerfil } = await admin.from("perfiles").select("id, email, nombre, apellidos, stripe_customer_id").eq("id", u.user.id).single();
    if (!perfil) {
      console.error("perfil", errPerfil);
      return responder({ error: "perfil" }, 500);
    }
    let cliente = perfil?.stripe_customer_id as string | null;
    if (!cliente) {
      const c = await stripe.customers.create({
        email: perfil.email,
        name: [perfil.nombre, perfil.apellidos].filter(Boolean).join(" "),
        metadata: { perfil_id: u.user.id },
      });
      cliente = c.id;
      await admin.from("perfiles").update({ stripe_customer_id: cliente }).eq("id", u.user.id);
    }

    const sesion = await stripe.checkout.sessions.create({
      mode: "payment",
      customer: cliente,
      client_reference_id: u.user.id,
      locale: "es",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: Math.round(Number(r.a_pagar) * 100),
            tax_behavior: "inclusive",
            product_data: { name: `Inscripción · ${r.titulo}` },
          },
        },
      ],
      metadata: { tipo: "inscripcion", inscripcion_id: r.id },
      payment_intent_data: { metadata: { tipo: "inscripcion", inscripcion_id: r.id } },
      success_url: confirmado,
      cancel_url: `${base}/app/eventos/${r.slug}/inscripcion`,
    });
    await admin.from("inscripciones").update({ stripe_session_id: sesion.id }).eq("id", r.id);
    return responder({ url: sesion.url });
  } catch (e) {
    console.error(e);
    return responder({ error: "stripe" }, 500);
  }
});
