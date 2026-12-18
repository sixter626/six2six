export const ESTADOS: Record<string, { t: string; clase: string }> = {
  nueva: { t: "Nueva", clase: "bg-verde text-blanco" },
  en_revision: { t: "En revisión", clase: "bg-[#FFF1C2] text-[#7A5B00]" },
  aprobada: { t: "Aprobada", clase: "bg-[#DFF3E8] text-verde-texto" },
  rechazada: { t: "Rechazada", clase: "bg-[#F3E1E1] text-[#9B2C2C]" },
};
export const NIVELES: Record<string, string> = { sixter: "Sixter", insider: "Sixter Insider" };
export const TIPOS_EVENTO: Record<string, string> = { ruta: "Rutas", tour: "Tours", trackday: "Trackdays", gala: "Galas", otro: "Otros" };

export const fechaHora = (iso: string) =>
  new Date(iso).toLocaleString("es-ES", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
