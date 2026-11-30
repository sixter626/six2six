import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Cliente para componentes de servidor (web pública, panel). Respeta las reglas RLS.
export async function crearClienteServidor() {
  const almacen = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => almacen.getAll(),
        setAll: (lista) => {
          try {
            lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
          } catch {
            // Llamado desde un Server Component: lo gestiona el middleware.
          }
        },
      },
    },
  );
}
