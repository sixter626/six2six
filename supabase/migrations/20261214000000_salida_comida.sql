-- Rutas: módulo "La Salida y La Comida" (debajo de La Ruta).
-- Nombre del punto de salida y del restaurante, cada uno con foto o vídeo de fondo.
alter table eventos
  add column if not exists salida_nombre    text,
  add column if not exists salida_media_url text,
  add column if not exists comida_nombre    text,
  add column if not exists comida_media_url text;
