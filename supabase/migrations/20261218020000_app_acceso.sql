-- App de miembros: acceso y garaje.

-- Revisa en cada entrada qué ve la persona en la app. El perfil se crea al
-- primer acceso (crear_perfil), pero una solicitud puede aprobarse o
-- rechazarse después: aquí se pone al día sin esperar a otro alta.
create or replace function mi_acceso()
returns table (estado estado_miembro, rol rol_usuario, nivel nivel_miembro)
language plpgsql security definer set search_path = public as $$
declare
  p perfiles;
  inv invitaciones;
  sol solicitudes_admision;
begin
  select * into p from perfiles where id = auth.uid();
  if p.id is null then return; end if;

  if p.estado in ('sin_acceso', 'en_revision') then
    select * into inv from invitaciones
     where lower(email) = lower(p.email) and aceptada_en is null
       and (caduca_en is null or caduca_en > now())
     order by created_at desc limit 1;
    select * into sol from solicitudes_admision
     where lower(email) = lower(p.email) order by created_at desc limit 1;

    if inv.id is not null then
      update perfiles set estado = 'invitado', nivel = inv.nivel,
             solicitud_id = coalesce(solicitud_id, inv.solicitud_id), updated_at = now()
       where id = p.id;
      update invitaciones set aceptada_en = now() where id = inv.id;
    elsif sol.id is not null and sol.estado in ('nueva', 'en_revision') then
      update perfiles set estado = 'en_revision', solicitud_id = coalesce(solicitud_id, sol.id), updated_at = now()
       where id = p.id and estado <> 'en_revision';
    elsif p.estado = 'en_revision' then
      update perfiles set estado = 'sin_acceso', updated_at = now() where id = p.id;
    end if;
  end if;

  return query select pf.estado, pf.rol, pf.nivel from perfiles pf where pf.id = auth.uid();
end $$;
grant execute on function mi_acceso() to authenticated;

-- Coche principal: solo uno por miembro (lo pide el índice único).
create or replace function hacer_principal(p_coche uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_dueno uuid;
begin
  select perfil_id into v_dueno from coches where id = p_coche;
  if v_dueno is null or (v_dueno <> auth.uid() and not es_admin()) then
    raise exception 'no_existe';
  end if;
  update coches set principal = false where perfil_id = v_dueno and principal and id <> p_coche;
  update coches set principal = true where id = p_coche;
end $$;
grant execute on function hacer_principal(uuid) to authenticated;

-- Fotos del garaje: carpeta privada. Cada uno sube a garaje/<su id>/…;
-- las ven el dueño, el equipo y los miembros activos.
insert into storage.buckets (id, name, public)
values ('garaje', 'garaje', false)
on conflict (id) do nothing;

create policy garaje_lectura on storage.objects for select to authenticated
  using (bucket_id = 'garaje' and ((storage.foldername(name))[1] = auth.uid()::text or public.es_miembro_activo()));
create policy garaje_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'garaje' and (storage.foldername(name))[1] = auth.uid()::text);
create policy garaje_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'garaje' and ((storage.foldername(name))[1] = auth.uid()::text or public.es_admin()));
