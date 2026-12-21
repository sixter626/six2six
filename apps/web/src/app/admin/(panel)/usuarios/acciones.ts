"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";

export type Rol = "miembro" | "editor" | "admin";
const ROLES: Rol[] = ["miembro", "editor", "admin"];
const ESTADOS = ["sin_acceso", "en_revision", "invitado", "activo", "caducado", "baja"];
const NIVELES = ["sixter", "insider"];

// Cambia el rol de un email. La regla (solo admins, siempre queda un admin, el propietario no se toca)
// vive en Supabase, en la función asignar_rol: la misma que usará la app.
export async function asignarRol(email: string, rol: Rol): Promise<{ error?: string }> {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") return { error: "Solo un administrador puede cambiar roles." };
  if (!ROLES.includes(rol)) return { error: "Rol no válido." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("asignar_rol", { p_email: email, p_rol: rol });
  if (error) return { error: error.message };
  revalidatePath("/admin/usuarios");
  return {};
}

// Estado de Miembro y nivel (Sixter / Insider) de un usuario con cuenta. Lo permite la regla RLS de admin.
export async function actualizarUsuario(id: string, campo: "estado" | "nivel", valor: string): Promise<{ error?: string }> {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") return { error: "Solo un administrador puede cambiar usuarios." };
  if (campo === "estado" && !ESTADOS.includes(valor)) return { error: "Estado no válido." };
  if (campo === "nivel" && !NIVELES.includes(valor)) return { error: "Nivel no válido." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("perfiles").update({ [campo]: valor, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/usuarios");
  return {};
}

// Europe Tour hechos antes de la app: cuentan para el rango (Rookie, Master, Legend).
export async function cambiarEuropeTours(id: string, n: number): Promise<{ error?: string }> {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") return { error: "Solo un administrador puede cambiar usuarios." };
  if (!Number.isInteger(n) || n < 0 || n > 60) return { error: "Número de Europe Tour no válido." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("perfiles").update({ et_historico: n, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/usuarios");
  return {};
}
