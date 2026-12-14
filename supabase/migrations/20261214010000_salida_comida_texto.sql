-- Rutas: texto descriptivo corto bajo el nombre en las tarjetas La Salida y La Comida.
alter table eventos
  add column if not exists salida_texto text,
  add column if not exists comida_texto text;
