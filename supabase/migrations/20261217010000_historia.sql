-- Historia (página /historia): capítulos y cifras editables desde el panel.
-- Lectura pública; solo el equipo (admin o editor) puede cambiarlos.
create table if not exists historia_capitulos (
  id         uuid primary key default gen_random_uuid(),
  orden      int  not null default 0,
  anio       text not null,                 -- "2017–2018", "2019"…
  titulo     text not null,
  texto      text,
  hitos      text[] not null default '{}',  -- etiquetas (lugares, hitos)
  foto_url   text,
  destacado  boolean not null default false, -- card grande con la foto de fondo
  updated_at timestamptz not null default now()
);

create table if not exists historia_cifras (
  id       uuid primary key default gen_random_uuid(),
  orden    int  not null default 0,
  valor    text not null,
  etiqueta text not null
);

alter table historia_capitulos enable row level security;
alter table historia_cifras    enable row level security;
create policy historia_capitulos_lectura on historia_capitulos for select using (true);
create policy historia_capitulos_editor  on historia_capitulos for all using (es_editor()) with check (es_editor());
create policy historia_cifras_lectura    on historia_cifras    for select using (true);
create policy historia_cifras_editor     on historia_cifras    for all using (es_editor()) with check (es_editor());
