import { createBrowserClient } from "@supabase/ssr";

// Cliente para componentes de navegador (formularios, app de miembros).
export function crearClienteNavegador() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
