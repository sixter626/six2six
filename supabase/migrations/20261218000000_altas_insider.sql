-- Sixter Insider: alta con el email desde la web (y más adelante desde la app).
-- La lógica vive aquí: se guarda el alta y se envía el contacto a HubSpot con la etiqueta "Insider"
-- (propiedad de contacto "etiquetas"). La clave de HubSpot se guarda en Vault con el nombre 'hubspot_token';
-- si aún no existe, las altas se quedan guardadas y se envían después con enviar_altas_insider().
create extension if not exists pg_net with schema extensions;

create table if not exists altas_insider (
  id               uuid primary key default gen_random_uuid(),
  email            text not null unique,
  origen           text not null default 'web',
  created_at       timestamptz not null default now(),
  hubspot_peticion bigint            -- id de la petición en pg_net (net._http_response) si ya se envió
);
alter table altas_insider enable row level security;
create policy altas_insider_equipo on altas_insider for select using (es_editor());

create or replace function enviar_insider_hubspot(p_email text) returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare v_token text; v_id bigint;
begin
  select decrypted_secret into v_token from vault.decrypted_secrets where name = 'hubspot_token' limit 1;
  if v_token is null then return null; end if;
  select net.http_post(
    url     := 'https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert',
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_token, 'Content-Type', 'application/json'),
    body    := jsonb_build_object('inputs', jsonb_build_array(jsonb_build_object(
                 'idProperty', 'email', 'id', p_email,
                 'properties', jsonb_build_object('email', p_email, 'etiquetas', 'Insider'))))
  ) into v_id;
  update altas_insider set hubspot_peticion = v_id where email = p_email;
  return v_id;
end $$;

create or replace function alta_insider(p_email text, p_origen text default 'web') returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare v_email text := lower(trim(p_email));
begin
  if v_email is null or length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'email_no_valido';
  end if;
  insert into altas_insider (email, origen) values (v_email, coalesce(nullif(trim(p_origen), ''), 'web'))
    on conflict (email) do nothing;
  perform enviar_insider_hubspot(v_email);
  return true;
end $$;

-- Reenvía a HubSpot las altas que aún no se habían enviado (p. ej. antes de guardar la clave)
create or replace function enviar_altas_insider() returns int
language plpgsql security definer set search_path = public, extensions as $$
declare r record; n int := 0;
begin
  if not es_editor() and current_user not in ('postgres', 'service_role') then raise exception 'sin_permiso'; end if;
  for r in select email from altas_insider where hubspot_peticion is null loop
    if enviar_insider_hubspot(r.email) is not null then n := n + 1; end if;
  end loop;
  return n;
end $$;

revoke all on function enviar_insider_hubspot(text) from public, anon, authenticated;
revoke all on function alta_insider(text, text) from public;
grant execute on function alta_insider(text, text) to anon, authenticated;
revoke all on function enviar_altas_insider() from public, anon;
grant execute on function enviar_altas_insider() to authenticated;
