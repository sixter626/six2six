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


/** Fuentes de Google sugeridas en los selectores del panel (se puede escribir cualquier otra). */
export const FUENTES = [
  "Archivo", "Anton", "Bebas Neue", "Oswald", "Barlow Condensed", "Big Shoulders Display", "Saira Condensed", "Teko",
  "Montserrat", "Inter", "Space Grotesk", "Syne", "Unbounded", "Archivo Black", "Archivo Narrow", "Michroma", "Orbitron",
  "Exo 2", "Rajdhani", "Russo One", "Chakra Petch", "Playfair Display", "Bodoni Moda", "DM Serif Display", "Cormorant Garamond",
  "Fraunces", "Libre Caslon Display", "Instrument Serif", "Abril Fatface", "Italiana", "Cinzel", "Poppins", "Manrope",
];
export const VARIANTES = [
  ["100", "Thin"], ["200", "ExtraLight"], ["300", "Light"], ["400", "Regular"], ["500", "Medium"],
  ["600", "SemiBold"], ["700", "Bold"], ["800", "ExtraBold"], ["900", "Black"],
];
