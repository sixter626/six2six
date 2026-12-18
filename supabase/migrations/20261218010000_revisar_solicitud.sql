-- Panel · Solicitudes: revisar una solicitud de admisión (en revisión, aprobar o rechazar).
-- Al aprobar se deja preparada la invitación a la app (aún sin enviar: el envío se hará aparte).
-- Al deshacer una aprobación se borra la invitación si todavía no se había enviado.
create or replace function revisar_solicitud(
  p_id uuid, p_estado estado_solicitud, p_nivel nivel_miembro default null, p_motivo text default null
) returns void
language plpgsql security definer set search_path = public as $$
declare s solicitudes_admision; v_nivel nivel_miembro; v_yo uuid;
begin
  if not es_admin() then raise exception 'sin_permiso'; end if;
  select * into s from solicitudes_admision where id = p_id for update;
  if not found then raise exception 'no_existe'; end if;
  if p_estado = 'rechazada' and coalesce(trim(p_motivo), '') = '' then raise exception 'falta_motivo'; end if;
  v_nivel := coalesce(p_nivel, s.nivel_propuesto);
  select id into v_yo from perfiles where id = auth.uid();
  update solicitudes_admision set
    estado          = p_estado,
    nivel_propuesto = v_nivel,
    motivo_rechazo  = case when p_estado = 'rechazada' then trim(p_motivo) else null end,
    revisada_por    = case when p_estado in ('aprobada', 'rechazada') then v_yo else null end,
    revisada_en     = case when p_estado in ('aprobada', 'rechazada') then now() else null end
  where id = p_id;
  if p_estado = 'aprobada' then
    update invitaciones set nivel = v_nivel, solicitud_id = s.id
      where lower(email) = lower(s.email) and aceptada_en is null;
    if not found then
      insert into invitaciones (email, nivel, solicitud_id, invitada_por) values (lower(s.email), v_nivel, s.id, v_yo);
    end if;
  elsif s.estado = 'aprobada' then
    delete from invitaciones where solicitud_id = s.id and aceptada_en is null and enviada_en is null;
  end if;
end $$;
revoke all on function revisar_solicitud(uuid, estado_solicitud, nivel_miembro, text) from public, anon;
grant execute on function revisar_solicitud(uuid, estado_solicitud, nivel_miembro, text) to authenticated;
