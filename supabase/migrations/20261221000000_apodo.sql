-- Nickname con el que se identifica cada miembro (no tiene por qué ser único). Sale en el carnet.
alter table perfiles add column if not exists apodo text;
