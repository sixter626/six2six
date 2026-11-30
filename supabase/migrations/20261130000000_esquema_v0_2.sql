-- =====================================================================
-- SIX2SIX · Base de datos única (Supabase / PostgreSQL)
-- Nutre la web pública (6to6motor.com), el panel de admin y la app de
-- miembros (primero web app / PWA, después app nativa).
-- v0.2 · 30-11-2026
--
-- Cambios respecto a v0.1
--  · socio → miembro, cuota → membership. Niveles Sixter / Sixter Insider.
--  · Solicitudes de admisión e invitaciones (flujo de alta completo).
--  · Garaje: varios coches, hasta 5 fotos, coche principal, matrícula privada.
--  · Eventos con el contenido completo de las fichas (Ruta y Tour), estilo
--    por tour, series para "Ediciones anteriores", vídeos, hoteles, etapas.
--  · Lista de espera con oferta de 48 h. Facturas rectificativas.
--  · Sponsors en 4 niveles, páginas de "Sobre 6to6", avisos de la app,
--    dispositivos para notificaciones push (app nativa).
--
-- Principio: toda la lógica de negocio vive aquí (RLS, funciones) y en
-- Supabase Edge Functions (Stripe, Holded, HubSpot, WhatsApp). La web,
-- el panel y las apps solo leen/escriben a través de Supabase, así la
-- app nativa reutiliza todo sin duplicar nada.
-- =====================================================================

-- ---------- Tipos ----------------------------------------------------
create type estado_miembro     as enum ('sin_acceso', 'en_revision', 'invitado', 'activo', 'caducado', 'baja');
create type nivel_miembro      as enum ('sixter', 'insider');
create type rol_usuario        as enum ('miembro', 'editor', 'admin');
create type tipo_fiscal        as enum ('persona', 'empresa');
create type estado_solicitud   as enum ('nueva', 'en_revision', 'aprobada', 'rechazada');
create type tipo_evento        as enum ('ruta', 'trackday', 'tour', 'gala', 'otro');
create type estado_inscripcion as enum ('pendiente_pago', 'pagada', 'lista_espera', 'oferta', 'cancelada', 'reembolsada');
create type estado_pago        as enum ('pendiente', 'pagado', 'fallido', 'reembolsado');
create type origen_factura     as enum ('membership', 'inscripcion');
create type tipo_factura       as enum ('ordinaria', 'rectificativa');
create type categoria_post     as enum ('eventos', 'sponsors', 'comunidad', 'historia');
create type nivel_sponsor      as enum ('main', 'premium', 'partner', 'colaborador');
create type plataforma_video   as enum ('youtube', 'instagram', 'directo');
create type tipo_hero          as enum ('imagen', 'video');

-- ---------- Admisión -------------------------------------------------
-- Formulario "Solicitud de admisión" de la web.
create table solicitudes_admision (
  id               uuid primary key default gen_random_uuid(),
  nombre           text not null,
  apellidos        text not null,
  email            text not null,
  telefono         text not null,
  poblacion        text,
  coche_marca      text not null,
  coche_modelo     text not null,
  coche_anio       int,
  padrino          text,                         -- Sixter que apadrina (texto libre)
  padrino_id       uuid,                         -- se enlaza al revisar (ref. perfiles)
  eventos_interes  tipo_evento[] not null default '{}',
  nivel_propuesto  nivel_miembro not null default 'sixter',
  estado           estado_solicitud not null default 'nueva',
  notas_internas   text,
  motivo_rechazo   text,
  revisada_por     uuid,                         -- admin (ref. perfiles)
  revisada_en      timestamptz,
  acepta_privacidad boolean not null,
  acepta_marketing boolean not null default false,
  hubspot_contact_id text,
  created_at       timestamptz not null default now()
);
create index on solicitudes_admision (lower(email));

-- Invitación a la app: al aprobar una solicitud o al invitar directamente.
-- El acceso se reconoce por el email (Google, Apple o enlace por email).
create table invitaciones (
  id            uuid primary key default gen_random_uuid(),
  email         text not null,
  nivel         nivel_miembro not null default 'sixter',
  solicitud_id  uuid references solicitudes_admision,
  invitada_por  uuid,                            -- admin (ref. perfiles)
  enviada_en    timestamptz,                     -- email + WhatsApp
  aceptada_en   timestamptz,                     -- primer acceso a la app
  caduca_en     timestamptz,
  created_at    timestamptz not null default now()
);
create unique index on invitaciones (lower(email)) where aceptada_en is null;

-- ---------- Miembros -------------------------------------------------
-- Una fila por usuario de auth. Las cuentas vinculadas (Google, Apple,
-- email) las gestiona Supabase Auth en auth.identities.
create table perfiles (
  id              uuid primary key references auth.users on delete cascade,
  nombre          text not null,
  apellidos       text,
  email           text not null,
  telefono        text,
  poblacion       text,
  avatar_url      text,
  estado          estado_miembro not null default 'sin_acceso',
  nivel           nivel_miembro  not null default 'sixter',
  rol             rol_usuario    not null default 'miembro',
  numero_miembro  int unique,                    -- se asigna al activar
  miembro_desde   date,
  padrino_id      uuid references perfiles,
  solicitud_id    uuid references solicitudes_admision,
  notif_push      boolean not null default true,
  notif_whatsapp  boolean not null default true,
  acepta_marketing boolean not null default false,  -- Mailchimp
  hubspot_contact_id  text,
  mailchimp_member_id text,
  stripe_customer_id  text,
  wallet_pass_serial  text,                      -- carnet en Apple/Google Wallet
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
alter table solicitudes_admision add foreign key (padrino_id)   references perfiles;
alter table solicitudes_admision add foreign key (revisada_por) references perfiles;
alter table invitaciones         add foreign key (invitada_por) references perfiles;

create sequence numero_miembro_seq start 500;   -- ajustar al último nº real

-- Perfiles fiscales (persona y/o empresa).
create table datos_facturacion (
  id            uuid primary key default gen_random_uuid(),
  perfil_id     uuid not null references perfiles on delete cascade,
  tipo          tipo_fiscal not null,
  nombre_fiscal text not null,
  nif           text not null,
  direccion     text not null,
  codigo_postal text not null,
  ciudad        text not null,
  provincia     text,
  pais          text not null default 'ES',
  email_factura text,
  predeterminado boolean not null default false,
  holded_contact_id text,
  created_at    timestamptz not null default now()
);

-- Membership Anual: una fila por periodo pagado.
create table memberships (
  id                   uuid primary key default gen_random_uuid(),
  perfil_id            uuid not null references perfiles on delete cascade,
  nivel                nivel_miembro not null,
  periodo_inicio       date not null,
  periodo_fin          date not null,
  importe              numeric(10,2) not null,
  estado               estado_pago not null default 'pendiente',
  renovacion_auto      boolean not null default true,
  datos_facturacion_id uuid references datos_facturacion,
  stripe_payment_id    text,
  stripe_subscription_id text,
  pagada_en            timestamptz,
  created_at           timestamptz not null default now()
);

-- ---------- Garaje ---------------------------------------------------
create table coches (
  id         uuid primary key default gen_random_uuid(),
  perfil_id  uuid not null references perfiles on delete cascade,
  marca      text not null,
  modelo     text not null,
  anio       int,
  color      text,
  principal  boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index on coches (perfil_id) where principal;   -- un solo principal

create table coche_fotos (
  id           uuid primary key default gen_random_uuid(),
  coche_id     uuid not null references coches on delete cascade,
  storage_path text not null,
  orden        int not null default 0,          -- 0 = portada
  created_at   timestamptz not null default now()
);

-- Matrícula aparte: solo la ven el dueño y la organización.
create table coches_privado (
  coche_id   uuid primary key references coches on delete cascade,
  matricula  text
);

-- Máximo 5 fotos por coche.
create or replace function limitar_fotos_coche() returns trigger
language plpgsql as $$
begin
  if (select count(*) from coche_fotos where coche_id = new.coche_id) >= 5 then
    raise exception 'Máximo 5 fotos por coche';
  end if;
  return new;
end $$;
create trigger coche_fotos_max before insert on coche_fotos
  for each row execute function limitar_fotos_coche();

-- ---------- Eventos --------------------------------------------------
-- Una fila por edición. "serie" agrupa ediciones (ruta-calcotada,
-- europe-tour…) para "Ediciones anteriores" y "Más rutas".
create table eventos (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null,
  serie            text,
  titulo           text not null,
  subtitulo        text,
  tipo             tipo_evento not null,
  texto_destacado  text,                 -- bloque 1 de la ficha
  resumen          text,                 -- tarjetas, SEO
  poster_url       text,                 -- 3:4
  hero_tipo        tipo_hero not null default 'imagen',
  hero_url         text,                 -- foto o vídeo en bucle
  fecha_inicio     timestamptz not null,
  fecha_fin        timestamptz,
  lugar_salida     text,                 -- Ruta: salida + hora (sin llegada)
  distancia_km     int,
  recorrido_titulo text,                 -- Ruta: "La Ruta" / Tour: recorrido
  recorrido_texto  text,
  recorrido_foto_url text,
  -- Estilo propio de cada tour (editable en el panel)
  estilo           jsonb not null default '{}'::jsonb,
     -- {fuente_titulo, fuente_subtitulo, color_fondo, acento, sombra}
  plazas_totales   int,
  lista_espera     boolean not null default true,
  publicado        boolean not null default false,
  visible_en_web   boolean not null default true,
  inscripcion_abre   timestamptz,
  inscripcion_cierra timestamptz,
  pago_final_antes   date,               -- tours con pago fraccionado
  whatsapp_grupo_url text,               -- solo inscritos
  roadbook_url       text,               -- solo inscritos
  cronica_post_id    uuid,               -- evento pasado → artículo (ref. posts)
  galeria_id         uuid,               -- evento pasado → fotos (ref. galerias)
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table evento_highlights (       -- tarjetas 3:4 en scroll horizontal
  id        uuid primary key default gen_random_uuid(),
  evento_id uuid not null references eventos on delete cascade,
  etiqueta  text,                       -- CARRETERA, BODEGA…
  titulo    text not null,
  foto_url  text,
  orden     int not null default 0
);

create table evento_etapas (           -- Tour: recorrido visual
  id        uuid primary key default gen_random_uuid(),
  evento_id uuid not null references eventos on delete cascade,
  dia       int not null,
  origen    text not null,
  destino   text not null,
  km        int,
  orden     int not null default 0
);

create table evento_cifras (           -- Tour: "8 países, 3.200 km…"
  id        uuid primary key default gen_random_uuid(),
  evento_id uuid not null references eventos on delete cascade,
  valor     text not null,
  etiqueta  text not null,
  orden     int not null default 0
);

create table evento_hoteles (          -- Tour: bloque Hoteles
  id        uuid primary key default gen_random_uuid(),
  evento_id uuid not null references eventos on delete cascade,
  nombre    text not null,
  ciudad    text,
  texto     text,
  foto_url  text,
  web_url   text,
  orden     int not null default 0
);

create table evento_videos (           -- vídeos del tour / evento pasado
  id         uuid primary key default gen_random_uuid(),
  evento_id  uuid not null references eventos on delete cascade,
  plataforma plataforma_video not null,
  url        text not null,
  titulo     text,
  orden      int not null default 0
);

-- Tarifas por evento. Precios solo visibles para miembros activos.
create table tarifas_evento (
  id           uuid primary key default gen_random_uuid(),
  evento_id    uuid not null references eventos on delete cascade,
  nombre       text not null,           -- Piloto, Solo comida…
  descripcion  text,
  precio       numeric(10,2) not null,  -- IVA incluido
  solo_nivel   nivel_miembro,           -- null = todos; 'insider' = tarifa Insider
  con_coche    boolean not null default true,
  plazas       int,
  orden        int not null default 0
);

create table tarifas_acompanante (
  id        uuid primary key default gen_random_uuid(),
  evento_id uuid not null references eventos on delete cascade,
  nombre    text not null default 'Copiloto',
  precio    numeric(10,2) not null,
  maximo    int not null default 3
);

create table inscripciones (
  id                   uuid primary key default gen_random_uuid(),
  evento_id            uuid not null references eventos,
  perfil_id            uuid not null references perfiles,
  tarifa_id            uuid not null references tarifas_evento,
  acompanantes         int not null default 0,
  importe_total        numeric(10,2) not null,
  coche_id             uuid references coches,       -- elegido del garaje
  notas                text,
  estado               estado_inscripcion not null default 'pendiente_pago',
  posicion_espera      int,
  oferta_caduca        timestamptz,                  -- oferta de lista de espera: 48 h
  datos_facturacion_id uuid references datos_facturacion,
  stripe_session_id    text,
  pagada_en            timestamptz,
  created_at           timestamptz not null default now(),
  unique (evento_id, perfil_id)
);

-- ---------- Facturas (espejo de Holded) ------------------------------
create table facturas (
  id               uuid primary key default gen_random_uuid(),
  perfil_id        uuid not null references perfiles,
  origen           origen_factura not null,
  tipo             tipo_factura not null default 'ordinaria',
  rectifica_id     uuid references facturas,
  membership_id    uuid references memberships,
  inscripcion_id   uuid references inscripciones,
  datos_facturacion_id uuid not null references datos_facturacion,
  holded_document_id text,
  numero           text,
  importe          numeric(10,2) not null,     -- negativo en rectificativas
  pdf_url          text,
  emitida_en       timestamptz,
  error_sync       text,
  created_at       timestamptz not null default now(),
  check ((origen = 'membership'  and membership_id  is not null)
      or (origen = 'inscripcion' and inscripcion_id is not null)),
  check (tipo = 'ordinaria' or rectifica_id is not null)
);

-- ---------- Galerías (desde Google Drive) -----------------------------
create table galerias (
  id              uuid primary key default gen_random_uuid(),
  evento_id       uuid references eventos,
  titulo          text not null,
  slug            text unique not null,
  fecha           date,
  portada_url     text,
  drive_folder_id text,
  solo_miembros   boolean not null default false,
  publicada       boolean not null default false,
  ultima_sync     timestamptz,
  created_at      timestamptz not null default now()
);

create table fotos (
  id            uuid primary key default gen_random_uuid(),
  galeria_id    uuid not null references galerias on delete cascade,
  storage_path  text not null,
  original_path text,                     -- alta resolución (descarga miembros)
  ancho         int,
  alto          int,
  orden         int not null default 0,
  drive_file_id text unique,
  created_at    timestamptz not null default now()
);

-- ---------- Contenido -----------------------------------------------
create table posts (                       -- Sixter News
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  titulo       text not null,
  extracto     text,
  contenido    text,                       -- rich text / markdown
  portada_url  text,                       -- 3:4
  video_url    text,
  categoria    categoria_post not null default 'comunidad',
  etiquetas    text[] not null default '{}',
  evento_id    uuid references eventos,    -- "Próxima edición" / relacionado
  exclusivo    boolean not null default false,   -- solo miembros
  publicado_en timestamptz,                -- null = borrador
  autor_id     uuid references perfiles,
  created_at   timestamptz not null default now()
);
alter table eventos add foreign key (cronica_post_id) references posts;
alter table eventos add foreign key (galeria_id)      references galerias;

create table patrocinadores (
  id       uuid primary key default gen_random_uuid(),
  nombre   text not null,
  nivel    nivel_sponsor not null,
  logo_url text,
  texto    text,                           -- Partners
  web_url  text,
  orden    int not null default 0,
  activo   boolean not null default true
);

-- Páginas editables: Qué es 6to6, Historia, La esencia de Europe Tour, legales.
create table paginas (
  slug         text primary key,
  titulo       text not null,
  bloques      jsonb not null default '[]'::jsonb,
  actualizada  timestamptz not null default now()
);

-- ---------- App: avisos y push ---------------------------------------
create table avisos (
  id         uuid primary key default gen_random_uuid(),
  perfil_id  uuid references perfiles on delete cascade,   -- null = todos
  evento_id  uuid references eventos,                      -- o inscritos de un evento
  titulo     text not null,
  texto      text,
  url        text,
  created_at timestamptz not null default now()
);
create table avisos_leidos (
  aviso_id  uuid references avisos on delete cascade,
  perfil_id uuid references perfiles on delete cascade,
  leido_en  timestamptz not null default now(),
  primary key (aviso_id, perfil_id)
);

create table dispositivos (              -- tokens push (PWA y app nativa)
  id         uuid primary key default gen_random_uuid(),
  perfil_id  uuid not null references perfiles on delete cascade,
  plataforma text not null,              -- web, ios, android
  token      text not null unique,
  created_at timestamptz not null default now()
);

-- Registro de sincronizaciones (HubSpot, Mailchimp, Holded, Drive, WhatsApp)
create table sync_log (
  id         bigint generated always as identity primary key,
  servicio   text not null,
  entidad    text not null,
  entidad_id uuid,
  ok         boolean not null,
  detalle    text,
  created_at timestamptz not null default now()
);

-- ---------- Funciones de acceso --------------------------------------
create or replace function es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol = 'admin');
$$;

create or replace function es_editor() returns boolean      -- admin o editor de contenido
language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol in ('admin', 'editor'));
$$;

create or replace function es_miembro_activo() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and estado = 'activo') or es_admin();
$$;

-- Inscrito en un evento (para WhatsApp, roadbook y lista de coches).
create or replace function inscrito_en(ev uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from inscripciones
                 where evento_id = ev and perfil_id = auth.uid() and estado = 'pagada');
$$;

-- ---------- Seguridad (RLS) ------------------------------------------
do $$ declare t text; begin
  foreach t in array array['solicitudes_admision','invitaciones','perfiles','datos_facturacion',
    'memberships','coches','coche_fotos','coches_privado','eventos','evento_highlights','evento_etapas',
    'evento_cifras','evento_hoteles','evento_videos','tarifas_evento','tarifas_acompanante',
    'inscripciones','facturas','galerias','fotos','posts','patrocinadores','paginas','avisos',
    'avisos_leidos','dispositivos','sync_log']
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;

-- Solicitudes: cualquiera puede enviar (formulario web); solo admin lee.
create policy solicitud_insert on solicitudes_admision for insert with check (estado = 'nueva');
create policy solicitud_propia on solicitudes_admision for select
  using (lower(email) = lower(auth.jwt()->>'email'));   -- pantalla "Solicitud en revisión"
create policy solicitud_admin  on solicitudes_admision for all using (es_admin());
create policy invit_admin      on invitaciones for all using (es_admin());

-- Perfiles: cada uno el suyo (sin tocar estado, nivel, rol ni nº); admin todo.
-- Los miembros activos ven nombre y avatar de otros (directorio y eventos).
create policy perfil_select on perfiles for select
  using (id = auth.uid() or es_admin() or (es_miembro_activo() and estado = 'activo'));
create policy perfil_update on perfiles for update using (id = auth.uid())
  with check (id = auth.uid()
    and estado = (select estado from perfiles where id = auth.uid())
    and nivel  = (select nivel  from perfiles where id = auth.uid())
    and rol    = (select rol    from perfiles where id = auth.uid())
    and numero_miembro is not distinct from (select numero_miembro from perfiles where id = auth.uid()));
create policy perfil_admin on perfiles for all using (es_admin());

create policy fiscal_propio on datos_facturacion for all
  using (perfil_id = auth.uid() or es_admin()) with check (perfil_id = auth.uid() or es_admin());

-- Garaje: el dueño gestiona; miembros activos ven coches y fotos de otros
-- (no la matrícula, que está en coches_privado).
create policy coches_propio on coches for all
  using (perfil_id = auth.uid() or es_admin()) with check (perfil_id = auth.uid() or es_admin());
create policy coches_miembros on coches for select using (es_miembro_activo());
create policy fotos_coche_propio on coche_fotos for all
  using (exists (select 1 from coches c where c.id = coche_id and (c.perfil_id = auth.uid() or es_admin())))
  with check (exists (select 1 from coches c where c.id = coche_id and (c.perfil_id = auth.uid() or es_admin())));
create policy fotos_coche_miembros on coche_fotos for select using (es_miembro_activo());
create policy matricula_propia on coches_privado for all
  using (exists (select 1 from coches c where c.id = coche_id and (c.perfil_id = auth.uid() or es_admin())))
  with check (exists (select 1 from coches c where c.id = coche_id and (c.perfil_id = auth.uid() or es_admin())));

-- Memberships, inscripciones y facturas: lectura del dueño; escritura por
-- Edge Functions (service role, webhooks de Stripe) o admin.
create policy memb_lectura  on memberships   for select using (perfil_id = auth.uid() or es_admin());
create policy inscr_lectura on inscripciones for select using (perfil_id = auth.uid() or es_admin());
create policy fact_lectura  on facturas      for select using (perfil_id = auth.uid() or es_admin());
create policy memb_admin    on memberships   for all using (es_admin());
create policy inscr_admin   on inscripciones for all using (es_admin());
create policy fact_admin    on facturas      for all using (es_admin());

-- Eventos y su contenido: misma ficha en web y app.
-- (whatsapp_grupo_url y roadbook_url se sirven solo vía la vista evento_privado)
create policy eventos_publico on eventos for select using (publicado and visible_en_web);
create policy eventos_miembros on eventos for select using (publicado and es_miembro_activo());
create policy eventos_editor  on eventos for all using (es_editor());
do $$ declare t text; begin
  foreach t in array array['evento_highlights','evento_etapas','evento_cifras','evento_hoteles','evento_videos']
  loop
    execute format('create policy %I on %I for select using (exists (select 1 from eventos e where e.id = evento_id and e.publicado and (e.visible_en_web or es_miembro_activo())))', t||'_lectura', t);
    execute format('create policy %I on %I for all using (es_editor())', t||'_editor', t);
  end loop;
end $$;

-- Precios: solo miembros activos.
create policy tarifas_miembros on tarifas_evento      for select using (es_miembro_activo());
create policy tarifas_admin    on tarifas_evento      for all using (es_admin());
create policy acomp_miembros   on tarifas_acompanante for select using (es_miembro_activo());
create policy acomp_admin      on tarifas_acompanante for all using (es_admin());

-- Galerías y fotos.
create policy galerias_lectura on galerias for select
  using (publicada and (not solo_miembros or es_miembro_activo()));
create policy galerias_editor on galerias for all using (es_editor());
create policy fotos_lectura on fotos for select
  using (exists (select 1 from galerias g where g.id = galeria_id
                 and g.publicada and (not g.solo_miembros or es_miembro_activo())));
create policy fotos_editor on fotos for all using (es_editor());

-- News, sponsors y páginas.
create policy posts_lectura on posts for select
  using (publicado_en is not null and publicado_en <= now() and (not exclusivo or es_miembro_activo()));
create policy posts_editor on posts for all using (es_editor());
create policy sponsors_lectura on patrocinadores for select using (activo);
create policy sponsors_editor  on patrocinadores for all using (es_editor());
create policy paginas_lectura  on paginas for select using (true);
create policy paginas_editor   on paginas for all using (es_editor());

-- Avisos y dispositivos.
create policy avisos_lectura on avisos for select
  using (perfil_id = auth.uid() or (perfil_id is null and evento_id is null and es_miembro_activo())
         or (evento_id is not null and inscrito_en(evento_id)) or es_admin());
create policy avisos_admin on avisos for all using (es_admin());
create policy leidos_propio on avisos_leidos for all
  using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());
create policy disp_propio on dispositivos for all
  using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());

create policy sync_admin on sync_log for select using (es_admin());

-- ---------- Vistas ---------------------------------------------------
-- Plazas libres (para la ficha, el listado y la barra "Inscríbete").
create view plazas_evento with (security_invoker = on) as
select e.id as evento_id,
       e.plazas_totales,
       coalesce(sum(1 + i.acompanantes) filter (where i.estado in ('pagada', 'oferta')), 0) as plazas_ocupadas,
       e.plazas_totales - coalesce(count(*) filter (where i.estado in ('pagada', 'oferta')), 0) as coches_libres,
       count(*) filter (where i.estado = 'lista_espera') as en_espera
from eventos e
left join inscripciones i on i.evento_id = e.id
group by e.id;

-- Datos privados del evento (grupo WhatsApp, roadbook) solo para inscritos.
create view evento_privado as
select e.id as evento_id, e.whatsapp_grupo_url, e.roadbook_url
from eventos e
where inscrito_en(e.id) or es_admin();

-- Ediciones anteriores: eventos pasados de la misma serie.
create view ediciones_anteriores with (security_invoker = on) as
select actual.id as evento_id, pasado.id as edicion_id, pasado.slug, pasado.titulo,
       pasado.poster_url, extract(year from pasado.fecha_inicio)::int as anio
from eventos actual
join eventos pasado on pasado.serie = actual.serie
                   and pasado.id <> actual.id
                   and pasado.fecha_inicio < now()
where actual.serie is not null;

-- ---------- Automatismos ---------------------------------------------
-- Al entrar por primera vez (email, Google o Apple) se crea el perfil y se
-- decide qué ve: invitado → Activar Membership; solicitud pendiente →
-- "Solicitud en revisión"; nada → sin acceso (enlace a la solicitud web).
create or replace function crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv invitaciones; sol solicitudes_admision; est estado_miembro := 'sin_acceso';
begin
  select * into inv from invitaciones
   where lower(email) = lower(new.email) and aceptada_en is null
     and (caduca_en is null or caduca_en > now())
   order by created_at desc limit 1;
  select * into sol from solicitudes_admision
   where lower(email) = lower(new.email) order by created_at desc limit 1;

  if inv.id is not null then est := 'invitado';
  elsif sol.id is not null and sol.estado in ('nueva', 'en_revision') then est := 'en_revision';
  end if;

  insert into perfiles (id, email, nombre, apellidos, telefono, poblacion, avatar_url,
                        estado, nivel, solicitud_id)
  values (new.id, new.email,
          coalesce(sol.nombre, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name',
                   split_part(new.email, '@', 1)),
          sol.apellidos, sol.telefono, sol.poblacion, new.raw_user_meta_data->>'avatar_url',
          est, coalesce(inv.nivel, 'sixter'), sol.id);

  if inv.id is not null then
    update invitaciones set aceptada_en = now() where id = inv.id;
  end if;

  -- El coche de la solicitud pasa a ser su primer coche del garaje.
  if sol.id is not null then
    insert into coches (perfil_id, marca, modelo, anio, principal)
    values (new.id, sol.coche_marca, sol.coche_modelo, sol.coche_anio, true);
  end if;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function crear_perfil();

-- Al pagar la Membership (lo llama el webhook de Stripe): activa, asigna nº.
create or replace function activar_membership(m uuid) returns void
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  update memberships set estado = 'pagado', pagada_en = now() where id = m returning perfil_id into p;
  update perfiles set estado = 'activo',
         numero_miembro = coalesce(numero_miembro, nextval('numero_miembro_seq')),
         miembro_desde  = coalesce(miembro_desde, current_date),
         updated_at = now()
   where id = p;
end $$;

-- Caducar miembros sin Membership vigente (diario, pg_cron).
create or replace function caducar_miembros() returns void
language sql security definer set search_path = public as $$
  update perfiles p set estado = 'caducado', updated_at = now()
  where p.estado = 'activo' and p.rol = 'miembro'
    and not exists (select 1 from memberships c where c.perfil_id = p.id
                    and c.estado = 'pagado' and c.periodo_fin >= current_date);
$$;

-- Lista de espera: al liberarse una plaza se ofrece al primero con 48 h
-- para pagar; las ofertas caducadas pasan al siguiente (cada hora, pg_cron).
create or replace function ofrecer_plaza(ev uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update inscripciones set estado = 'lista_espera', oferta_caduca = null,
         posicion_espera = (select coalesce(max(posicion_espera), 0) + 1 from inscripciones where evento_id = ev)
   where evento_id = ev and estado = 'oferta' and oferta_caduca < now();
  update inscripciones set estado = 'oferta', oferta_caduca = now() + interval '48 hours'
   where id = (select i.id from inscripciones i join plazas_evento pe on pe.evento_id = i.evento_id
               where i.evento_id = ev and i.estado = 'lista_espera' and pe.coches_libres > 0
               order by i.posicion_espera limit 1);
end $$;
