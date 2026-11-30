import { crearClienteServidor } from "@/lib/supabase/server";

// Portada provisional: comprueba la conexión con la base de datos.
export const dynamic = "force-dynamic";

export default async function Home() {
  let estado = "Sin configurar";
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await crearClienteServidor();
    const { error } = await supabase.from("eventos").select("id", { count: "exact", head: true });
    estado = error ? `Error: ${error.message}` : "Conectada";
  }
  return (
    <main className="min-h-screen bg-tinta text-white flex flex-col items-center justify-center gap-6 px-6 text-center">
      <span className="font-display font-black text-4xl tracking-wide" style={{ fontStretch: "125%" }}>
        SIX2SIX
      </span>
      <p className="text-gris max-w-md">Nueva web en construcción.</p>
      <p className="text-sm text-gris">Base de datos: {estado}</p>
    </main>
  );
}
