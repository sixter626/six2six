import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** Barra superior de las pantallas interiores: atrás + título. "sobreFoto" para fichas con hero. */
export function BarraApp({ atras, titulo, sobreFoto = false }: { atras: string; titulo?: string; sobreFoto?: boolean }) {
  return (
    <div
      className={`${sobreFoto ? "absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-black/50 to-transparent" : "relative"} flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),12px)] pb-2 text-blanco`}
    >
      <Link href={atras} aria-label="Atrás" className="flex h-11 w-11 items-center justify-center">
        <ChevronLeft size={26} strokeWidth={2} />
      </Link>
      {titulo && <span className="text-[15px] font-semibold">{titulo}</span>}
      <span className="w-11" />
    </div>
  );
}

/** Logo horizontal blanco */
export function LogoApp({ alto = 18 }: { alto?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/marca/six2six-horizontal-blanco.svg" alt="SIX2SIX" height={alto} style={{ height: alto, width: "auto" }} />;
}
