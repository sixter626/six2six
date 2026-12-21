-- El Club: Sixters con rango, coches en venta, Contenidos (Drive), Ventajas,
-- Rutas, publicaciones en redes y copilotos.

-- ---------- Rango Europe Tour ---------------------------------------
-- Europe Tour previos a la app (los carga el equipo desde el panel).
alter table perfiles add column if not exists et_historico int not null default 0 check (et_historico >= 0);

-- Europe Tour en los que alguien está dentro (inscripción pagada) más los previos.
create or replace function europe_tours_de(p uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select et_historico from perfiles where id = p), 0)
       + (select count(distinct i.evento_id)::int from inscripciones i join eventos e on e.id = i.evento_id
          where i.perfil_id = p and e.serie = 'et' and i.estado = 'pagada');
$$;

-- Rookie: su primer Europe Tour · Master: 2 a 5 · Legend: 6 o más · Sin Europe Tour: sin rango.
create or replace function rango_et(n int) returns text
language sql immutable as $$
  select case when n >= 6 then 'legend' when n >= 2 then 'master' when n = 1 then 'rookie' else null end;
$$;

-- ---------- Garaje: coche en venta ----------------------------------
alter table coches add column if not exists en_venta boolean not null default false;

-- ---------- Directorio de Sixters -----------------------------------
-- Solo datos que pueden ver otros Miembros: nada de email, teléfono ni matrícula.
create or replace function directorio_sixters()
returns table (id uuid, nombre text, apellidos text, apodo text, avatar_url text, poblacion text,
               miembro_desde date, numero_miembro int, europe_tours int, rango text, coche text, desde timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.nombre, p.apellidos, p.apodo, p.avatar_url, p.poblacion, p.miembro_desde, p.numero_miembro,
         europe_tours_de(p.id), rango_et(europe_tours_de(p.id)),
         (select c.marca || ' ' || c.modelo from coches c where c.perfil_id = p.id order by c.principal desc, c.created_at limit 1),
         coalesce(p.miembro_desde::timestamptz, p.created_at)
  from perfiles p
  where p.estado = 'activo' and p.nivel = 'sixter' and es_miembro_activo();
$$;
revoke all on function directorio_sixters() from public, anon;
grant execute on function directorio_sixters() to authenticated;

-- Ficha de un Sixter: sus Europe Tour (años) y cuántos eventos ha hecho.
create or replace function ficha_sixter(p uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not es_miembro_activo() then null else jsonb_build_object(
    'eventos', (select count(*) from inscripciones where perfil_id = p and estado = 'pagada'),
    'europe_tours', (select coalesce(jsonb_agg(extract(year from e.fecha_inicio)::int order by e.fecha_inicio), '[]'::jsonb)
                     from inscripciones i join eventos e on e.id = i.evento_id
                     where i.perfil_id = p and e.serie = 'et' and i.estado = 'pagada')
  ) end;
$$;
revoke all on function ficha_sixter(uuid) from public, anon;
grant execute on function ficha_sixter(uuid) to authenticated;

-- ---------- Contenidos: carpeta de Drive de cada evento -------------
alter table eventos add column if not exists drive_url text;
-- Solo para Miembros: no sale en la web pública.
create or replace function contenidos_eventos()
returns table (id uuid, slug text, titulo text, tipo tipo_evento, serie text, fecha_inicio timestamptz, poster_url text, hero_url text, drive_url text)
language sql stable security definer set search_path = public as $$
  select e.id, e.slug, e.titulo, e.tipo, e.serie, e.fecha_inicio, e.poster_url, e.hero_url, e.drive_url
  from eventos e
  where e.drive_url is not null and e.publicado and (es_miembro_activo() or es_editor())
  order by e.fecha_inicio desc;
$$;
revoke all on function contenidos_eventos() from public, anon;
grant execute on function contenidos_eventos() to authenticated;

-- ---------- Ventajas de los partners --------------------------------
alter table patrocinadores add column if not exists ventaja text;
alter table patrocinadores add column if not exists codigo text;
alter table patrocinadores add column if not exists categoria text;
alter table patrocinadores add column if not exists condiciones text;

-- El código y las condiciones son solo para Miembros.
create or replace function ventajas_partners()
returns table (id uuid, nombre text, categoria text, logo_url text, web_url text, ventaja text, codigo text, condiciones text, orden int)
language sql stable security definer set search_path = public as $$
  select s.id, s.nombre, s.categoria, s.logo_url, s.web_url, s.ventaja, s.codigo, s.condiciones, s.orden
  from patrocinadores s
  where s.activo and s.ventaja is not null and (es_miembro_activo() or es_editor())
  order by case s.nivel when 'main' then 0 when 'premium' then 1 when 'partner' then 2 else 3 end, s.orden;
$$;
revoke all on function ventajas_partners() from public, anon;
grant execute on function ventajas_partners() to authenticated;

-- ---------- Rutas ----------------------------------------------------
create table if not exists rutas (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  nombre      text not null,
  zona        text,                         -- Sitges · Valls · Priorat
  region      text,                         -- Cataluña
  foto_url    text,
  descripcion text,
  km          int,
  duracion    text,                         -- 4 h 30
  desnivel    int,                          -- metros
  dificultad  int check (dificultad between 1 and 5),
  trafico     int check (trafico between 1 and 5),
  tipo        text check (tipo in ('montana', 'costa', 'puertos', 'mixta')),
  gpx_url     text,
  maps_url    text,
  anios       text,                         -- "2027 · 2026 · 2025"
  orden       int not null default 0,
  publicada   boolean not null default true,
  created_at  timestamptz not null default now()
);
alter table rutas enable row level security;
drop policy if exists rutas_miembros on rutas;
drop policy if exists rutas_editor on rutas;
create policy rutas_miembros on rutas for select using (publicada and es_miembro_activo());
create policy rutas_editor on rutas for all using (es_editor()) with check (es_editor());

-- ---------- Publicaciones en redes ----------------------------------
create table if not exists publicaciones_redes (
  id           uuid primary key default gen_random_uuid(),
  red          text not null check (red in ('instagram', 'youtube', 'tiktok')),
  url          text not null unique,
  imagen_url   text,
  titulo       text,
  publicada_en timestamptz not null default now(),
  created_at   timestamptz not null default now()
);
alter table publicaciones_redes enable row level security;
drop policy if exists redes_miembros on publicaciones_redes;
drop policy if exists redes_editor on publicaciones_redes;
create policy redes_miembros on publicaciones_redes for select using (es_miembro_activo());
create policy redes_editor on publicaciones_redes for all using (es_editor()) with check (es_editor());

-- ---------- Copilotos -----------------------------------------------
create table if not exists copilotos (
  id         uuid primary key default gen_random_uuid(),
  perfil_id  uuid not null references perfiles on delete cascade default auth.uid(),
  nombre     text not null,
  apellidos  text,
  email      text,
  telefono   text,
  created_at timestamptz not null default now()
);
alter table copilotos enable row level security;
drop policy if exists copilotos_propios on copilotos;
create policy copilotos_propios on copilotos for all
  using (perfil_id = auth.uid() or es_admin()) with check (perfil_id = auth.uid() or es_admin());

alter table inscripciones add column if not exists copiloto_id uuid references copilotos on delete set null;

-- El Miembro asigna (o quita) el copiloto de su inscripción.
create or replace function asignar_copiloto(p_inscripcion uuid, p_copiloto uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_copiloto is not null and not exists (select 1 from copilotos where id = p_copiloto and perfil_id = auth.uid()) then
    raise exception 'Copiloto no válido';
  end if;
  update inscripciones set copiloto_id = p_copiloto
  where id = p_inscripcion and perfil_id = auth.uid() and estado not in ('cancelada', 'rechazada', 'reembolsada');
  if not found then raise exception 'Inscripción no encontrada'; end if;
end $$;
revoke all on function asignar_copiloto(uuid, uuid) from public, anon;
grant execute on function asignar_copiloto(uuid, uuid) to authenticated;
