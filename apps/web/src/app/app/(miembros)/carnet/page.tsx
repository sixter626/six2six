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
  const sub = [desde && `Miembro desde ${desde}`, coche && `${coche.marca} ${coche.modelo}`, `${eventos ?? 0} ${eventos === 1 ? "evento" : "eventos"}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      {/* Carnet: fondo gris antracita con marco verde */}
      <div className="relative mx-5 mt-6 aspect-[1400/812] overflow-hidden rounded-[10px] bg-negro shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/app/carnet-fondo.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        {/* Composición tipo tarjeta premium: textos pequeños, espaciados y alineados a los bordes */}
        <div className="absolute inset-0 flex flex-col justify-between px-[8%] pt-[8%] pb-[7.5%] [text-shadow:0_1px_6px_rgba(0,0,0,0.8)]">
          <div className="flex items-start justify-between">
            <LogoApp alto={13} />
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[#3BE28A] uppercase">{NIVELES[perfil.nivel]}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[8px] font-semibold tracking-[0.22em] text-[#8A9096] uppercase">Nº de miembro</span>
            <span className="text-[17px] font-medium tracking-[0.32em] tabular-nums">{numeroMiembro(perfil.numero_miembro)}</span>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-[12px] font-semibold tracking-[0.14em] uppercase">{nombreCompleto(perfil)}</span>
              {perfil.apodo && <span className="truncate text-[11px] font-medium tracking-[0.04em] text-[#3BE28A]">{perfil.apodo}</span>}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="text-[8px] font-semibold tracking-[0.22em] text-[#8A9096] uppercase">{esLifetime(membership) ? "Membership" : "Válida hasta"}</span>
              <span className="text-[12px] font-semibold tracking-[0.12em] uppercase tabular-nums">
                {esLifetime(membership) ? "Lifetime" : membership ? corta(membership.periodo_fin) : "—"}
              </span>
            </div>
          </div>
        </div>
      </div>
      {sub && <p className="px-6 pt-3 text-center text-[13px] text-[#8A9096]">{sub}</p>}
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
