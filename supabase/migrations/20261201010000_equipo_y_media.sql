-- Equipo de SIX2SIX con acceso al panel, y almacenamiento de fotos y vídeos.

-- ---------- Equipo ---------------------------------------------------
-- Lista de emails del equipo y su papel. Al entrar en el panel con uno de
-- estos emails, su perfil recibe ese papel automáticamente.
create table if not exists equipo (
  email        text primary key,
  rol          rol_usuario not null check (rol in ('admin', 'editor')),
  propietario  boolean not null default false,
  created_at   timestamptz not null default now()
);
alter table equipo enable row level security;
create policy equipo_admin on equipo for all using (es_admin());
create policy equipo_propio on equipo for select using (lower(email) = lower(auth.jwt()->>'email'));

-- Aplica el papel del equipo a un perfil (al crearse o al cambiar la lista).
create or replace function aplicar_equipo() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update perfiles p
     set rol = new.rol, estado = 'activo', updated_at = now()
   where lower(p.email) = lower(new.email);
  return new;
end $$;
drop trigger if exists equipo_cambiado on equipo;
create trigger equipo_cambiado after insert or update on equipo
  for each row execute function aplicar_equipo();

-- Al quitar a alguien del equipo vuelve a ser un perfil sin acceso al panel.
create or replace function quitar_equipo() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update perfiles p set rol = 'miembro', updated_at = now()
   where lower(p.email) = lower(old.email);
  return old;
end $$;
drop trigger if exists equipo_quitado on equipo;
create trigger equipo_quitado after delete on equipo
  for each row execute function quitar_equipo();

-- Al crearse un perfil (primer acceso), si su email es del equipo, recibe su papel.
create or replace function perfil_de_equipo() returns trigger
language plpgsql security definer set search_path = public as $$
declare e equipo;
begin
  select * into e from equipo where lower(email) = lower(new.email);
  if e.email is not null then
    new.rol := e.rol;
    new.estado := 'activo';
  end if;
  return new;
end $$;
drop trigger if exists perfil_equipo on perfiles;
create trigger perfil_equipo before insert on perfiles
  for each row execute function perfil_de_equipo();

grant select on equipo to authenticated;
grant insert, update, delete on equipo to authenticated;

-- ---------- Fotos y vídeos (Supabase Storage) --------------------------
-- Bucket público "media": pósters, heros, highlights, News, sponsors.
-- Cualquiera puede ver los archivos; solo el equipo puede subir o borrar.
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy media_lectura on storage.objects for select
  using (bucket_id = 'media');
create policy media_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.es_editor());
create policy media_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.es_editor());
create policy media_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.es_editor());
