// Fechas en hora de Madrid. Los formularios usan "datetime-local" (sin zona);
// la base de datos guarda instantes con zona (timestamptz).

const ZONA = "Europe/Madrid";

function desfaseMadrid(fecha: Date): string {
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: ZONA, timeZoneName: "longOffset" })
    .formatToParts(fecha)
    .find((p) => p.type === "timeZoneName")?.value; // "GMT+01:00"
  const m = partes?.match(/GMT([+-]\d{2}:\d{2})/);
  return m ? m[1] : "+00:00";
}

/** "2027-03-14T09:00" (hora de Madrid) → ISO con zona, o null si está vacío. */
export function localAISO(valor: FormDataEntryValue | null): string | null {
  const v = typeof valor === "string" ? valor.trim() : "";
  if (!v) return null;
  const aprox = new Date(`${v}:00Z`);
  return `${v}:00${desfaseMadrid(aprox)}`;
}

/** ISO de la base de datos → "2027-03-14T09:00" en hora de Madrid, para rellenar el formulario. */
export function isoALocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: ZONA,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** "14 mar 2027" */
export function fechaCorta(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("es-ES", { timeZone: ZONA, day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso),
  );
}

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-ES", { timeZone: ZONA, ...o });

/** "30 ENE 2027" o, si dura varios días, "8–14 ABR 2027" */
export function fechaEvento(inicio: string, fin?: string | null): string {
  const a = new Date(inicio);
  const limpiar = (t: string) => t.replace(".", "").toUpperCase();
  if (!fin) return limpiar(fmt({ day: "numeric", month: "short", year: "numeric" }).format(a));
  const b = new Date(fin);
  const mismoDia = fmt({ dateStyle: "short" }).format(a) === fmt({ dateStyle: "short" }).format(b);
  if (mismoDia) return limpiar(fmt({ day: "numeric", month: "short", year: "numeric" }).format(a));
  const mismoMes = fmt({ month: "numeric", year: "numeric" }).format(a) === fmt({ month: "numeric", year: "numeric" }).format(b);
  if (mismoMes)
    return `${fmt({ day: "numeric" }).format(a)}–${limpiar(fmt({ day: "numeric", month: "short", year: "numeric" }).format(b))}`;
  return `${limpiar(fmt({ day: "numeric", month: "short" }).format(a))} – ${limpiar(fmt({ day: "numeric", month: "short", year: "numeric" }).format(b))}`;
}

/** "09:00" */
export function horaEvento(iso: string): string {
  return fmt({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}

/** "MARZO 2027" */
export function mesEvento(iso: string): string {
  return fmt({ month: "long", year: "numeric" }).format(new Date(iso)).replace(" de ", " ").toUpperCase();
}
