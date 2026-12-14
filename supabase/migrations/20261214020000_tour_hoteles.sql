-- Tours: cabecera del bloque Hoteles (título, texto y foto o vídeo de fondo).
-- La lista de hoteles va en evento_hoteles; cifras, etapas y vídeos en sus tablas.
alter table eventos
  add column if not exists hoteles_titulo    text,
  add column if not exists hoteles_texto     text,
  add column if not exists hoteles_media_url text;
