/** Tipografía de Google Fonts para el título del hero. variante: "400", "700", "400i"... */
export type FuenteTitulo = { familia: string; variante: string; mayusculas?: boolean; ancho?: boolean };

export function urlFuente(f: FuenteTitulo) {
  const cursiva = f.variante.endsWith("i");
  const peso = Number.parseInt(f.variante, 10) || 400;
  return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.familia).replace(/%20/g, "+")}:ital,wght@${cursiva ? 1 : 0},${peso}&display=swap`;
}

export function cssFuente(f: FuenteTitulo) {
  const cursiva = f.variante.endsWith("i");
  const peso = Number.parseInt(f.variante, 10) || 400;
  const familia = f.familia.replace(/["\\<>]/g, "");
  return `.hero-titulo{font-family:"${familia}",system-ui,sans-serif!important;font-weight:${peso}!important;font-style:${cursiva ? "italic" : "normal"}!important;font-stretch:normal!important;text-transform:${f.mayusculas === false ? "none" : "uppercase"}!important;letter-spacing:normal!important}`;
}

