import { Suspense } from "react";
import Link from "next/link";
import { exigirEquipo } from "@/lib/equipo";
import { crearClienteServidor } from "@/lib/supabase/server";
import { NavLista, NavPanel } from "@/components/admin/nav-panel";

export const metadata = { title: "Panel · SIX2SIX" };

// Cuántas solicitudes nuevas hay, para el aviso junto a "Solicitudes". La RLS solo deja contarlas a los admins.
async function NavConAvisos() {
  await exigirEquipo();
  const supabase = await crearClienteServidor();
  const [{ count }, { count: inscripciones }] = await Promise.all([
    supabase.from("solicitudes_admision").select("id", { count: "exact", head: true }).eq("estado", "nueva"),
    // por revisar: solicitudes de plaza y transferencias pendientes de confirmar
    supabase
      .from("inscripciones")
      .select("id", { count: "exact", head: true })
      .or("estado.eq.solicitada,and(estado.eq.pendiente_pago,metodo_pago.eq.transferencia)"),
  ]);
  return <NavPanel solicitudesNuevas={count ?? 0} inscripcionesPendientes={inscripciones ?? 0} />;
}

async function Usuario() {
  const yo = await exigirEquipo();
  return (
    <div className="flex flex-col gap-3 border-t border-white/10 pt-4 text-[13px]">
      <span className="flex flex-col">
        <span className="font-semibold">{yo.nombre || yo.email}</span>
        <span className="text-gris">{yo.rol === "admin" ? "Administrador" : "Editor"}</span>
      </span>
      <form action="/admin/salir" method="post">
        <button type="submit" className="text-gris underline hover:text-blanco">
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}

// Comprueba el acceso antes de mostrar cualquier contenido del panel.
async function Protegido({ children }: { children: React.ReactNode }) {
  await exigirEquipo();
  return <>{children}</>;
}

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap">
      <aside className="flex w-full flex-col gap-6 bg-negro p-4 text-blanco md:sticky md:top-0 md:h-screen md:w-64 md:gap-8 md:overflow-y-auto md:p-5">
        <Link href="/admin" aria-label="SIX2SIX · Panel" className="px-3 pt-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={130} height={30} />
        </Link>
        <Suspense fallback={<NavLista />}>
          <NavConAvisos />
        </Suspense>
        <div className="mt-auto px-3">
          <Suspense fallback={null}>
            <Usuario />
          </Suspense>
        </div>
      </aside>
      <main className="fondo-panel min-w-0 flex-[999_1_560px] p-6 md:p-10">
        <Suspense fallback={<p className="text-gris-oscuro">Cargando…</p>}>
          <Protegido>{children}</Protegido>
        </Suspense>
      </main>
    </div>
  );
}
