import "server-only";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { CAMPOS_EVENTO, type Evento } from "@/lib/eventos";

export type PerfilApp = {
  id: string;
  nombre: string;
  apellidos: string | null;
  apodo: string | null;
  email: string;
  telefono: string | null;
  poblacion: string | null;
  avatar_url: string | null;
  estado: "sin_acceso" | "en_revision" | "invitado" | "activo" | "caducado" | "baja";
  nivel: "sixter" | "insider";
  rol: "miembro" | "editor" | "admin";
  numero_miembro: number | null;
  miembro_desde: string | null;
  solicitud_id: string | null;
  notif_push: boolean;
  notif_whatsapp: boolean;
  acepta_marketing: boolean;
};

const CAMPOS_PERFIL =
  "id, nombre, apellidos, apodo, email, telefono, poblacion, avatar_url, estado, nivel, rol, numero_miembro, miembro_desde, solicitud_id, notif_push, notif_whatsapp, acepta_marketing";

// Quién está dentro de la app. Sin sesión, a la pantalla de acceso.
// mi_acceso (Supabase) pone al día el estado: invitación aceptada, solicitud en revisión…
export async function sesionApp() {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/app/acceso");
  await supabase.rpc("mi_acceso");
  const { data: perfil } = await supabase.from("perfiles").select(CAMPOS_PERFIL).eq("id", user.id).single();
  if (!perfil) redirect("/app/acceso?error=perfil");
  return { supabase, perfil: perfil as PerfilApp };
}

/** Miembro con Membership activa (o alguien del equipo, para probar). Si no, a su pantalla de estado. */
export async function exigirMiembro() {
  const s = await sesionApp();
  if (!puedeEntrar(s.perfil)) redirect("/app/estado");
  return s;
}

// Entran los Sixters con Membership activa y el equipo. Sixter Insider no tiene app (solo comunicaciones).
export const puedeEntrar = (p: PerfilApp) => (p.estado === "activo" && p.nivel === "sixter") || p.rol === "admin" || p.rol === "editor";

export const euros = (n: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

export const NIVELES: Record<string, string> = { sixter: "Sixter", insider: "Sixter Insider" };

export const nombreCompleto = (p: { nombre: string; apellidos: string | null }) => [p.nombre, p.apellidos].filter(Boolean).join(" ");

export const numeroMiembro = (n: number | null) => (n ? String(n).padStart(5, "0") : "—");

type Cliente = Awaited<ReturnType<typeof crearClienteServidor>>;

/** Eventos que ve un miembro: los publicados, también los que no salen en la web. */
export async function eventosApp(supabase: Cliente): Promise<{ proximos: Evento[]; pasados: Evento[] }> {
  const { data } = await supabase.from("eventos").select(CAMPOS_EVENTO).eq("publicado", true).order("fecha_inicio", { ascending: true });
  const ahora = Date.now();
  const todos = (data ?? []) as Evento[];
  const finDe = (e: Evento) => new Date(e.fecha_fin ?? e.fecha_inicio).getTime();
  return {
    proximos: todos.filter((e) => finDe(e) >= ahora),
    pasados: todos.filter((e) => finDe(e) < ahora).reverse(),
  };
}

/** Membership vigente (la última pagada). */
export async function membershipActual(supabase: Cliente, perfilId: string) {
  const { data } = await supabase
    .from("memberships")
    .select("periodo_inicio, periodo_fin, renovacion_auto, estado")
    .eq("perfil_id", perfilId)
    .eq("estado", "pagado")
    .order("periodo_fin", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as { periodo_inicio: string; periodo_fin: string; renovacion_auto: boolean } | null;
}

/** Membership vitalicia (Lifetime): se guarda con fin en 2099 o después. */
export const esLifetime = (m: { periodo_fin: string } | null) => !!m && new Date(m.periodo_fin).getFullYear() >= 2099;

/** Fotos del garaje: carpeta privada, se sirven con enlaces firmados de 1 hora. */
export async function urlsGaraje(supabase: Cliente, rutas: string[]) {
  if (!rutas.length) return {} as Record<string, string>;
  const { data } = await supabase.storage.from("garaje").createSignedUrls(rutas, 3600);
  return Object.fromEntries((data ?? []).filter((d) => d.signedUrl).map((d) => [d.path, d.signedUrl])) as Record<string, string>;
}
