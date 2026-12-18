// Lugares visitados en cada edición del Europe Tour (del gráfico de ediciones), con su bandera. Clave: año.
const CODIGO: Record<string, string> = {
  "España": "es",
  "Alemania": "de",
  "Suiza": "ch",
  "Italia": "it",
  "Mónaco": "mc",
  "Austria": "at",
  "Francia": "fr",
  "Reino Unido": "gb",
  "Hungría": "hu",
  "Eslovenia": "si",
  "Croacia": "hr",
  "Andorra": "ad",
  "Eslovaquia": "sk",
  "Grecia": "gr",
  "Bulgaria": "bg",
  "Turquía": "tr",
  "Bélgica": "be",
  "Rep. Checa": "cz",
  "Montenegro": "me",
  "Bosnia": "ba",
  "Serbia": "rs",
  "Albania": "al",
  "Rumanía": "ro",
  "Países Bajos": "nl"
};

export const LUGARES_ET: Record<string, string[]> = {
  "2011": [
    "España",
    "Alemania",
    "Suiza",
    "Italia",
    "Mónaco"
  ],
  "2012": [
    "España",
    "Alemania",
    "Austria",
    "Italia",
    "Mónaco",
    "Francia"
  ],
  "2013": [
    "España",
    "Francia",
    "Reino Unido",
    "Suiza",
    "Italia",
    "Mónaco"
  ],
  "2014": [
    "España",
    "Italia",
    "Mónaco",
    "Francia"
  ],
  "2015": [
    "España",
    "Austria",
    "Hungría",
    "Eslovenia",
    "Italia",
    "Mónaco"
  ],
  "2016": [
    "España",
    "Alemania",
    "Suiza",
    "Italia",
    "Mónaco"
  ],
  "2017": [
    "España",
    "Italia",
    "Croacia",
    "Eslovenia",
    "Mónaco"
  ],
  "2018": [
    "España",
    "Andorra",
    "Francia",
    "Italia",
    "Austria",
    "Eslovaquia",
    "Hungría"
  ],
  "2019": [
    "España",
    "Italia",
    "Grecia",
    "Bulgaria",
    "Turquía"
  ],
  "2021": [
    "Francia",
    "Bélgica",
    "Alemania",
    "Austria",
    "Italia",
    "Mónaco"
  ],
  "2022": [
    "Rep. Checa",
    "Austria",
    "Eslovenia",
    "Croacia",
    "Montenegro",
    "Bosnia",
    "Serbia",
    "Bulgaria"
  ],
  "2023": [
    "España",
    "Francia",
    "Mónaco",
    "Suiza"
  ],
  "2024": [
    "Grecia",
    "Albania",
    "Montenegro",
    "Bosnia",
    "Croacia",
    "Eslovenia",
    "Italia",
    "Francia",
    "Mónaco"
  ],
  "2025": [
    "Rumanía",
    "Serbia",
    "Croacia",
    "Eslovenia",
    "Austria",
    "Italia"
  ],
  "2026": [
    "Italia",
    "Suiza",
    "Alemania",
    "Países Bajos"
  ]
};

export function lugaresEdicion(anio: string) {
  return (LUGARES_ET[anio] ?? []).map((nombre) => ({
    nombre,
    bandera: CODIGO[nombre] ? `https://flagcdn.com/w40/${CODIGO[nombre]}.png` : null,
  }));
}
