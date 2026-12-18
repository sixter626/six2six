import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { TablaSolicitudes } from "./tabla";

export const metadata = { title: "Solicitudes · Panel · SIX2SIX" };

export default async function Solicitudes() {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") {
    return (
      <div className="flex flex-col gap-2">
        <h1 className="titulo text-3xl">Solicitudes</h1>
        <p className="text-[13px] text-gris-oscuro">Solo los administradores pueden ver y revisar las solicitudes de admisión.</p>
      </div>
    );
  }
  const supabase = await crearClienteServidor();
  const { data } = await supabase
    .from("solicitudes_admision")
    .select("id, nombre, apellidos, email, telefono, poblacion, coche_marca, coche_modelo, coche_anio, padrino, estado, nivel_propuesto, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="flex max-w-[1280px] flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="titulo text-3xl">Solicitudes</h1>
        <p className="text-[13px] text-gris-oscuro">
          Las solicitudes de admisión que llegan desde la web. Abre una para revisarla, aprobarla o rechazarla.
        </p>
      </div>
      <TablaSolicitudes
        filas={(data ?? []).map((s) => ({
          id: s.id,
          nombre: [s.nombre, s.apellidos].filter(Boolean).join(" "),
          email: s.email,
          telefono: s.telefono,
          poblacion: s.poblacion ?? "",
          coche: [s.coche_marca, s.coche_modelo, s.coche_anio].filter(Boolean).join(" "),
          padrino: s.padrino ?? "",
          estado: s.estado,
          nivel: s.nivel_propuesto,
          fecha: s.created_at,
        }))}
      />
    </div>
  );
}
