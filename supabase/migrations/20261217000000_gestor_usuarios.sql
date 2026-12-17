-- Gestor de usuarios y roles (panel → Usuarios). Solo administradores.
-- El papel en el panel vive en "equipo" (los triggers ya lo copian a perfiles.rol).
-- Esta función es la única puerta para cambiar roles: la usan el panel web y, más adelante, la app.
create or replace function asignar_rol(p_email text, p_rol rol_usuario)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(trim(p_email));
  v_prop  boolean;
begin
  if not es_admin() then
    raise exception 'Solo un administrador puede cambiar roles';
  end if;
  if v_email = '' or v_email not like '%@%' then
    raise exception 'Email no válido';
  end if;
  select propietario into v_prop from equipo where lower(email) = v_email;
  if coalesce(v_prop, false) and p_rol <> 'admin' then
    raise exception 'El propietario de la cuenta siempre es administrador';
  end if;

  if p_rol in ('admin', 'editor') then
    insert into equipo (email, rol) values (v_email, p_rol)
    on conflict (email) do update set rol = excluded.rol;
  else
    delete from equipo where lower(email) = v_email;
    update perfiles set rol = 'miembro', updated_at = now() where lower(email) = v_email;
  end if;

  if not exists (select 1 from equipo where rol = 'admin') then
    raise exception 'Tiene que quedar al menos un administrador';
  end if;
end $$;
revoke all on function asignar_rol(text, rol_usuario) from public;
grant execute on function asignar_rol(text, rol_usuario) to authenticated;
