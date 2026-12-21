// Avisos de Stripe. Se despliega SIN verificación JWT: lo protege la firma de Stripe.
// invoice.paid → registra el periodo pagado y activa al miembro (y el saldo de la matrícula).
// checkout.session.completed (inscripción a evento) → inscripción pagada y saldo descontado.
// customer.subscription.updated / deleted → renovación automática activada o cancelada.
import Stripe from "npm:stripe@17.7.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { httpClient: Stripe.createFetchHttpClient() });
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const cripto = Stripe.createSubtleCryptoProvider();

const fecha = (s: number) => new Date(s * 1000).toISOString().slice(0, 10);

Deno.serve(async (req) => {
  const firma = req.headers.get("Stripe-Signature");
  const cuerpo = await req.text();
  let evento: Stripe.Event;
  try {
    evento = await stripe.webhooks.constructEventAsync(cuerpo, firma!, Deno.env.get("STRIPE_WEBHOOK_SECRET")!, undefined, cripto);
  } catch {
    return new Response("firma no válida", { status: 400 });
  }

  try {
    if (evento.type === "invoice.paid") {
      const f = evento.data.object as Stripe.Invoice;
      const subId = typeof f.subscription === "string" ? f.subscription : f.subscription?.id;
      if (!subId) return new Response("ok");
      const sub = await stripe.subscriptions.retrieve(subId);
      const perfil = sub.metadata?.perfil_id;
      if (!perfil) return new Response("sin perfil", { status: 200 });
      const linea = f.lines.data.find((l) => l.price?.recurring) ?? f.lines.data[0];
      const { error } = await admin.rpc("registrar_pago_membership", {
        p_perfil: perfil,
        p_inicio: fecha(linea.period.start),
        p_fin: fecha(linea.period.end),
        p_importe: f.amount_paid / 100,
        p_primera: f.billing_reason === "subscription_create",
        p_pago: f.id,
        p_suscripcion: subId,
      });
      if (error) throw error;
    }

    if (evento.type === "checkout.session.completed") {
      const s = evento.data.object as Stripe.Checkout.Session;
      if (s.metadata?.tipo === "inscripcion" && s.payment_status === "paid") {
        const { error } = await admin.rpc("confirmar_inscripcion", {
          p_inscripcion: s.metadata.inscripcion_id,
          p_pago: typeof s.payment_intent === "string" ? s.payment_intent : s.id,
          p_importe: (s.amount_total ?? 0) / 100,
        });
        if (error) throw error;
      }
    }

    if (evento.type === "customer.subscription.updated" || evento.type === "customer.subscription.deleted") {
      const s = evento.data.object as Stripe.Subscription;
      const auto = evento.type === "customer.subscription.updated" && !s.cancel_at_period_end && ["active", "trialing", "past_due"].includes(s.status);
      const { error } = await admin.rpc("actualizar_renovacion", { p_suscripcion: s.id, p_auto: auto });
      if (error) throw error;
    }
  } catch (e) {
    console.error(e);
    return new Response("error", { status: 500 });
  }
  return new Response("ok");
});
