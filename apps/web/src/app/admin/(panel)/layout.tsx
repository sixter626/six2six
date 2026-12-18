import { Suspense } from "react";
import Link from "next/link";
import { exigirEquipo } from "@/lib/equipo";

export const metadata = { title: "Panel · SIX2SIX" };

const SECCIONES = [
  { href: "/admin", label: "Resumen", lista: true },
  { href: "/admin/home", label: "Home", lista: true },
  { href: "/admin/eventos", label: "Eventos", lista: true },
  { href: "/admin/solicitudes", label: "Solicitudes", lista: true },
  { href: "#", label: "Miembros", lista: false },
  { href: "#", label: "Inscripciones", lista: false },
  { href: "/admin/news", label: "News", lista: true },
  { href: "/admin/sponsors", label: "Sponsors", lista: true },
  { href: "/admin/historia", label: "Historia", lista: true },
  { href: "/admin/importar", label: "Importar desde Wix", lista: true },
  { href: "/admin/importar/eventos-pasados", label: "Eventos pasados", lista: true },
  { href: "/admin/usuarios", label: "Usuarios", lista: true },
  { href: "#", label: "Ajustes", lista: false },
];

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
      <aside className="flex w-full flex-col gap-8 bg-negro p-6 text-blanco md:min-h-screen md:w-60">
        <Link href="/admin" aria-label="SIX2SIX · Panel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" width={130} height={30} />
        </Link>
        <nav aria-label="Panel" className="flex flex-row flex-wrap gap-1 md:flex-col">
          {SECCIONES.map((s) =>
            s.lista ? (
              <Link key={s.label} href={s.href} className="rounded-full px-3 py-2 text-[13px] font-semibold hover:bg-superficie-oscura">
                {s.label}
              </Link>
            ) : (
              <span key={s.label} className="px-3 py-2 text-[13px] text-gris" title="Próximamente">
                {s.label}
              </span>
            ),
          )}
        </nav>
        <div className="mt-auto">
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
