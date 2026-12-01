import { createClient } from "@supabase/supabase-js";

// Cliente sin sesión para el contenido público (web): se puede cachear.
export function clientePublico() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
