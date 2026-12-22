import { crearClienteServidor } from "@/lib/supabase/server";

// PDF de una factura de Holded. Lo sirve la función holded-factura, que comprueba que la factura es tuya.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await crearClienteServidor();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return new Response("Sin sesión", { status: 401 });
  const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/holded-factura?factura=${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
    cache: "no-store",
  });
  if (!r.ok) return new Response("La factura aún no está disponible. Vuelve a intentarlo en unos minutos.", { status: r.status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(r.body, {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": r.headers.get("Content-Disposition") ?? "inline", "Cache-Control": "private, no-store" },
  });
}
