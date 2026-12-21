import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { Equipo } from "./equipo";
import { TablaUsuarios } from "./tabla";

export const metadata = { title: "Usuarios · Panel · SIX2SIX" };

export default async function Usuarios() {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") {
    return (
      <div className="flex flex-col gap-2">
        <h1 className="titulo text-3xl">Usuarios</h1>
        <p className="text-[13px] text-gris-oscuro">Solo los administradores pueden gestionar usuarios y roles.</p>
      </div>
    );
  }
  const supabase = await crearClienteServidor();
  const [{ data: equipo }, { data: perfiles }] = await Promise.all([
    supabase.from("equipo").select("email, rol, propietario, created_at").order("email"),
    supabase
      .from("perfiles")
      .select("id, nombre, apellidos, email, rol, estado, nivel, numero_miembro, et_historico, created_at")
      .order("created_at", { ascending: false }),
  ]);
  const conCuenta = new Set((perfiles ?? []).map((p) => p.email.toLowerCase()));
  const nombres = Object.fromEntries((perfiles ?? []).map((p) => [p.email.toLowerCase(), [p.nombre, p.apellidos].filter(Boolean).join(" ")]));

  return (
    <div className="flex max-w-[1200px] flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="titulo text-3xl">Usuarios</h1>
        <p className="text-[13px] text-gris-oscuro">Quién entra al panel y con qué papel, y las personas con cuenta en la web y la app.</p>
      </div>
      <Equipo
        yo={yo.email}
        filas={(equipo ?? []).map((e) => ({
          email: e.email,
          rol: e.rol as "admin" | "editor",
          propietario: e.propietario,
          nombre: nombres[e.email.toLowerCase()] ?? "",
          haEntrado: conCuenta.has(e.email.toLowerCase()),
        }))}
      />
      <TablaUsuarios
        filas={(perfiles ?? []).map((p) => ({
          id: p.id,
          nombre: [p.nombre, p.apellidos].filter(Boolean).join(" "),
          email: p.email,
          rol: p.rol,
          estado: p.estado,
          nivel: p.nivel,
          numero: p.numero_miembro,
          et: p.et_historico ?? 0,
          alta: p.created_at,
        }))}
        yo={yo.email}
      />
    </div>
  );
}
