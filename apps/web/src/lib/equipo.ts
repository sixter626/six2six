import "server-only";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";

export type MiembroEquipo = {
  id: string;
  email: string;
  nombre: string;
  rol: "admin" | "editor";
};

// Comprueba que quien entra al panel es del equipo. Si no hay sesión, al acceso.
export async function exigirEquipo(): Promise<MiembroEquipo> {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/acceso");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("id, email, nombre, rol")
    .eq("id", user.id)
    .single();

  if (!perfil || (perfil.rol !== "admin" && perfil.rol !== "editor")) {
    redirect("/admin/acceso?error=sin-permiso");
  }
  return perfil as MiembroEquipo;
}
