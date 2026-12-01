-- Contenido de la web: marca de ejemplo, categorías de News, autor, mensajes de contacto.

alter table eventos        add column if not exists ejemplo boolean not null default false;
alter table posts          add column if not exists ejemplo boolean not null default false;
alter table posts          add column if not exists autor_nombre text;
alter table posts          add column if not exists lectura_min int;
alter table patrocinadores add column if not exists ejemplo boolean not null default false;
alter type categoria_post add value if not exists 'cronicas';

-- Mensajes del formulario de contacto de la web.
create table if not exists mensajes_contacto (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null,
  email      text not null,
  telefono   text,
  asunto     text not null default 'Información general',
  mensaje    text not null,
  acepta_privacidad boolean not null,
  leido      boolean not null default false,
  created_at timestamptz not null default now()
);
alter table mensajes_contacto enable row level security;
drop policy if exists contacto_insert on mensajes_contacto;
drop policy if exists contacto_admin on mensajes_contacto;
create policy contacto_insert on mensajes_contacto for insert with check (acepta_privacidad and not leido);
create policy contacto_admin on mensajes_contacto for all using (es_admin());
grant insert on mensajes_contacto to anon, authenticated;
grant select, update, delete on mensajes_contacto to authenticated;
