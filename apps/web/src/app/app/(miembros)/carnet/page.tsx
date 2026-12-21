import { Suspense } from "react";
import QRCode from "qrcode";
import { esLifetime, exigirMiembro, membershipActual, NIVELES, nombreCompleto, numeroMiembro } from "@/lib/app";
import { BarraApp, LogoApp } from "@/components/app/barra";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Carnet · SIX2SIX" };

const corta = (iso: string) => new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "2-digit", year: "2-digit" }).format(new Date(iso));

async function Carnet() {
  const { supabase, perfil } = await exigirMiembro();
  const [membership, { count: eventos }, { data: coche }] = await Promise.all([
    membershipActual(supabase, perfil.id),
    supabase.from("inscripciones").select("id", { count: "exact", head: true }).eq("perfil_id", perfil.id).eq("estado", "pagada"),
    supabase.from("coches").select("marca, modelo").eq("perfil_id", perfil.id).eq("principal", true).maybeSingle(),
  ]);
  // El QR identifica al miembro en acreditaciones y partners (la lectura se hará desde el panel).
  const qr = await QRCode.toString(`SIX2SIX:${perfil.numero_miembro ?? "-"}:${perfil.id}`, {
    type: "svg",
    margin: 0,
    color: { dark: "#0B0B0C", light: "#FFFFFF" },
  });
  const desde = perfil.miembro_desde ? new Date(perfil.miembro_desde).getFullYear() : null;
  const sub = [desde && `Miembro desde ${desde}`, coche && `${coche.marca} ${coche.modelo}`].filter(Boolean).join(" · ");

  return (
    <>
      <div className="mx-5 mt-6 flex flex-col gap-[26px] rounded-[10px] border border-white/[0.14] bg-[linear-gradient(150deg,#1E2023_0%,#0E0F10_70%)] p-6">
        <div className="flex items-start justify-between">
          <LogoApp alto={20} />
          <span className="rounded-full border border-verde px-2.5 py-1 text-[11px] font-semibold tracking-[0.16em] text-verde uppercase">
            {NIVELES[perfil.nivel]}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="titulo text-[28px] leading-none">{nombreCompleto(perfil)}</span>
          {sub && <span className="text-sm text-[#B4B8BC]">{sub}</span>}
        </div>
        <dl className="m-0 grid grid-cols-3 gap-3">
          {[
            ["Nº", numeroMiembro(perfil.numero_miembro)],
            esLifetime(membership) ? ["Membership", "Lifetime"] : ["Válida hasta", membership ? corta(membership.periodo_fin) : "—"],
            ["Eventos", String(eventos ?? 0)],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="text-[10px] font-semibold tracking-[0.2em] text-gris uppercase">{k}</dt>
              <dd className="m-0 text-base font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mx-5 mt-5 flex flex-col items-center gap-2.5 rounded-[10px] bg-blanco p-5">
        <div role="img" aria-label="Código QR de miembro" className="h-[180px] w-[180px] [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
        <span className="text-center text-[13px] text-[#45494E]">Muéstralo en la acreditación de cada evento y en los partners</span>
      </div>
      <p className="px-8 pt-5 text-center text-xs leading-normal text-[#8A9096]">
        Pronto podrás añadir el carnet a Apple Wallet y Google Wallet.
      </p>
    </>
  );
}

export default function PaginaCarnet() {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app" titulo="Carnet de miembro" />
      <Suspense fallback={null}>
        <Carnet />
      </Suspense>
    </main>
  );
}
