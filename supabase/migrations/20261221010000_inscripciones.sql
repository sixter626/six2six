-- Inscripción a eventos desde la app.
-- 1) preparar_inscripcion (la llama la Edge Function con la sesión del miembro): valida, calcula
--    el total, aplica el saldo y deja la inscripción pendiente de pago (o en lista de espera).
--    Si el saldo lo cubre todo, queda pagada al momento.
-- 2) confirmar_inscripcion (la llama el webhook de Stripe): marca pagada y descuenta el saldo usado.

alter table inscripciones add column if not exists saldo_usado numeric(10,2) not null default 0;
create unique index if not exists inscripciones_stripe_session on inscripciones (stripe_session_id) where stripe_session_id is not null;

-- Ticket de prueba: Ruta Calçotada 2027, 185 € IVA incluido
insert into tarifas_evento (evento_id, nombre, descripcion, precio, con_coche, orden)
select id, 'Ticket', 'Coche y piloto · comida incluida', 185.00, true, 0
from eventos where slug = 'ruta-calcotada-2027'
  and not exists (select 1 from tarifas_evento t join eventos e on e.id = t.evento_id where e.slug = 'ruta-calcotada-2027');

create or replace function preparar_inscripcion(
  p_evento uuid, p_tarifa uuid, p_acompanantes int, p_coche uuid, p_fiscal uuid, p_usar_saldo boolean
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_yo uuid := auth.uid();
  v_nivel nivel_miembro;
  t tarifas_evento;
  a tarifas_acompanante;
  e eventos;
  v_ins inscripciones;
  v_total numeric(10,2);
  v_saldo numeric(10,2) := 0;
  v_libres int;
  v_estado estado_inscripcion;
  v_id uuid;
begin
  if v_yo is null or not es_miembro_activo() then raise exception 'sin_permiso'; end if;
  select nivel into v_nivel from perfiles where id = v_yo;
  select * into e from eventos where id = p_evento and publicado;
  if e.id is null then raise exception 'no_existe'; end if;
  if coalesce(e.fecha_fin, e.fecha_inicio) < now() then raise exception 'evento_pasado'; end if;
  select * into t from tarifas_evento where id = p_tarifa and evento_id = p_evento;
  if t.id is null then raise exception 'tarifa_no_valida'; end if;
  if t.solo_nivel is not null and t.solo_nivel <> v_nivel then raise exception 'tarifa_no_valida'; end if;

  p_acompanantes := greatest(coalesce(p_acompanantes, 0), 0);
  select * into a from tarifas_acompanante where evento_id = p_evento order by precio limit 1;
  if p_acompanantes > 0 and (a.id is null or p_acompanantes > a.maximo) then raise exception 'acompanantes_no_validos'; end if;
  if p_coche is not null and not exists (select 1 from coches where id = p_coche and perfil_id = v_yo) then raise exception 'coche_no_valido'; end if;
  if t.con_coche and p_coche is null then raise exception 'falta_coche'; end if;
  if p_fiscal is null or not exists (select 1 from datos_facturacion where id = p_fiscal and perfil_id = v_yo) then raise exception 'falta_fiscal'; end if;

  select * into v_ins from inscripciones where evento_id = p_evento and perfil_id = v_yo;
  if v_ins.estado in ('pagada', 'lista_espera') then raise exception 'ya_inscrito'; end if;

  v_total := t.precio + p_acompanantes * coalesce(a.precio, 0);

  -- ¿Quedan plazas? (sin límite si el evento no tiene plazas definidas). Una oferta de la lista de espera ya tiene su plaza.
  select coches_libres into v_libres from plazas_evento where evento_id = p_evento;
  if v_ins.estado = 'oferta' or e.plazas_totales is null or coalesce(v_libres, 1) > 0 then
    v_estado := 'pendiente_pago';
  else
    v_estado := 'lista_espera';
  end if;

  if v_estado = 'pendiente_pago' and p_usar_saldo then
    select least(coalesce(sum(importe), 0), v_total) into v_saldo from movimientos_saldo where perfil_id = v_yo;
    v_saldo := greatest(v_saldo, 0);
  end if;

  if v_ins.id is null then
    insert into inscripciones (evento_id, perfil_id, tarifa_id, acompanantes, importe_total, coche_id, estado,
                               datos_facturacion_id, saldo_usado, posicion_espera)
    values (p_evento, v_yo, p_tarifa, p_acompanantes, v_total, p_coche, v_estado, p_fiscal, v_saldo,
            case when v_estado = 'lista_espera' then (select coalesce(max(posicion_espera), 0) + 1 from inscripciones where evento_id = p_evento) end)
    returning id into v_id;
  else
    update inscripciones set tarifa_id = p_tarifa, acompanantes = p_acompanantes, importe_total = v_total, coche_id = p_coche,
           estado = case when v_ins.estado = 'oferta' then 'oferta' else v_estado end,
           datos_facturacion_id = p_fiscal, saldo_usado = v_saldo, stripe_session_id = null,
           posicion_espera = case when v_estado = 'lista_espera' then coalesce(v_ins.posicion_espera,
             (select coalesce(max(posicion_espera), 0) + 1 from inscripciones where evento_id = p_evento)) end
     where id = v_ins.id
    returning id into v_id;
  end if;

  -- Todo con saldo: confirmada al momento
  if v_estado = 'pendiente_pago' and v_total - v_saldo <= 0 then
    perform confirmar_inscripcion(v_id, 'saldo:' || v_id, 0);
  end if;

  return jsonb_build_object(
    'id', v_id,
    'estado', (select estado from inscripciones where id = v_id),
    'total', v_total,
    'saldo', v_saldo,
    'a_pagar', case when v_estado = 'lista_espera' then 0 else v_total - v_saldo end,
    'titulo', e.titulo || ' · ' || t.nombre,
    'slug', e.slug
  );
end $$;
revoke all on function preparar_inscripcion(uuid, uuid, int, uuid, uuid, boolean) from public, anon;
grant execute on function preparar_inscripcion(uuid, uuid, int, uuid, uuid, boolean) to authenticated;

create or replace function confirmar_inscripcion(p_inscripcion uuid, p_pago text, p_importe numeric) returns void
language plpgsql security definer set search_path = public as $$
declare i inscripciones;
begin
  select * into i from inscripciones where id = p_inscripcion for update;
  if i.id is null then raise exception 'no_existe'; end if;
  if i.estado = 'pagada' then return; end if;  -- aviso repetido de Stripe
  update inscripciones set estado = 'pagada', pagada_en = now(), oferta_caduca = null, posicion_espera = null
   where id = i.id;
  if i.saldo_usado > 0 then
    insert into movimientos_saldo (perfil_id, importe, concepto, inscripcion_id, stripe_ref)
    values (i.perfil_id, -i.saldo_usado,
            'Inscripción · ' || (select titulo from eventos where id = i.evento_id), i.id, 'insc:' || i.id)
    on conflict (stripe_ref) do nothing;
  end if;
end $$;
revoke all on function confirmar_inscripcion(uuid, text, numeric) from public, anon, authenticated;
grant execute on function confirmar_inscripcion(uuid, text, numeric) to service_role;
