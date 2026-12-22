-- Event Control (artefacto de producción): sus eventos, para vincularlos con los de la web/app,
-- y el conector "SIX2SIX" por el que Event Control trae las inscripciones de la app.

-- Eventos de Event Control. Los manda el propio Event Control al abrirse (herramienta sincronizar_eventos).
create table if not exists event_control_eventos (
  id             text primary key,          -- id del evento en Event Control
  nombre         text not null,
  codigo         text,                      -- CAL27, ET27…
  mes            text,                      -- 2027-03
  coches         int,
  actualizado_en timestamptz not null default now()
);
alter table event_control_eventos enable row level security;
drop policy if exists ece_equipo on event_control_eventos;
create policy ece_equipo on event_control_eventos for select using (es_editor());

-- Vínculo: cada evento de la web/app apunta (o no) a uno de Event Control.
alter table eventos add column if not exists event_control_id text references event_control_eventos(id) on delete set null;
create index if not exists eventos_event_control on eventos(event_control_id);

-- Clave del conector: va dentro de la dirección que se pega en claude.ai. Solo la ven los admins.
create table if not exists conector_event_control (
  id        int primary key default 1 check (id = 1),
  token     text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  creado_en timestamptz not null default now()
);
insert into conector_event_control (id) values (1) on conflict (id) do nothing;
alter table conector_event_control enable row level security;
drop policy if exists cec_admin on conector_event_control;
create policy cec_admin on conector_event_control for select using (es_admin());

-- Carga inicial (los 5 eventos que hay hoy en Event Control)
insert into event_control_eventos (id, nombre, codigo, mes, coches) values
  ('027xkzlskyhozid0i0e6', 'Iberian Tour Transpir 27', 'IBT27', '2027-05', 30),
  ('5tnwfbbkibghw7nyujey', 'Ruta Calçotada 2027', 'CAL27', null, 60),
  ('6h5uvz86iprfffuq2v7d', 'Collection Tour Tokyo Drift', 'CTJ27', null, 30),
  ('NYT27', 'New Year Tour & Route 2027', 'NYT27', null, 106),
  ('kjq6g2n6s4xxxap8puz6', 'EUROPE TOUR 2027', 'ET27', '2027-06', 80)
on conflict (id) do update set nombre = excluded.nombre, codigo = excluded.codigo, mes = excluded.mes, coches = excluded.coches, actualizado_en = now();
