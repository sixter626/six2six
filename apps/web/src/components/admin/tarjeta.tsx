/** Bloque del panel en su propia tarjeta blanca (estilo Shopify). */
export function Tarjeta({
  titulo,
  ayuda,
  accion,
  sinRelleno,
  className = "",
  children,
}: {
  titulo?: string;
  ayuda?: React.ReactNode;
  accion?: React.ReactNode;
  sinRelleno?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`tarjeta flex flex-col gap-4 ${sinRelleno ? "!p-0 overflow-hidden" : ""} ${className}`}>
      {(titulo || accion) && (
        <div className={`flex flex-wrap items-start justify-between gap-3 ${sinRelleno ? "px-5 pt-5 md:px-6 md:pt-6" : ""}`}>
          <div className="flex flex-col gap-1">
            {titulo && <h2 className="tarjeta-titulo">{titulo}</h2>}
            {ayuda && <p className="text-[13px] text-gris-oscuro">{ayuda}</p>}
          </div>
          {accion}
        </div>
      )}
      {children}
    </section>
  );
}

/** Barra de guardar fija abajo, también en tarjeta. */
export const BARRA_GUARDAR = "tarjeta sticky bottom-4 z-10 flex flex-wrap items-center gap-4 !py-4";
