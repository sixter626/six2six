import { Suspense } from "react";
import { crearClienteServidor } from "@/lib/supabase/server";

// Portada provisional: comprueba la conexión con la base de datos.
async function EstadoBaseDatos() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return <>Sin configurar</>;
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("eventos").select("id", { count: "exact", head: true });
  return <>{error ? `Error: ${error.message}` : "Conectada"}</>;
}

export default function Home() {
  return (
    <main className="min-h-screen bg-negro text-white flex flex-col items-center justify-center gap-6 px-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={240} height={55} />
      <p className="text-gris max-w-md">Nueva web en construcción.</p>
      <p className="text-sm text-gris">
        Base de datos:{" "}
        <Suspense fallback="comprobando…">
          <EstadoBaseDatos />
        </Suspense>
      </p>
    </main>
  );
}
