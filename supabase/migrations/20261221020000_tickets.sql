-- Tickets de evento (tarifas_evento ampliadas) e inscripción con aprobación y transferencia.
-- Parte 1 (va sola: los valores nuevos de un enum no se pueden usar en la misma transacción)
alter type estado_inscripcion add value if not exists 'solicitada';  -- pendiente de aprobación del equipo
alter type estado_inscripcion add value if not exists 'rechazada';

-- Parte 2
alter table tarifas_evento
  add column if not exists venta_inicio        timestamptz,
  add column if not exists venta_fin           timestamptz,
  add column if not exists iva                 text not null default 'incluido' check (iva in ('incluido', 'mas_iva', 'exento')),
  add column if not exists iva_porcentaje      numeric(5,2) not null default 21,
  add column if not exists pago_tarjeta        boolean not null default true,
  add column if not exists pago_transferencia  boolean not null default false,
  add column if not exists requiere_aprobacion boolean not null default false,
  add column if not exists activo              boolean not null default true;

alter table inscripciones
  add column if not exists metodo_pago    text check (metodo_pago in ('tarjeta', 'transferencia')),
  add column if not exists aprobada_por   uuid references perfiles,
  add column if not exists aprobada_en    timestamptz,
  add column if not exists motivo_rechazo text;

-- Datos para pagar por transferencia (comunes a todos los eventos)
create table if not exists datos_transferencia (
  id         int primary key default 1 check (id = 1),
  titular    text,
  iban       text,
  banco      text,
  nota       text,
  updated_at timestamptz not null default now()
);
insert into datos_transferencia (id) values (1) on conflict do nothing;
alter table datos_transferencia enable row level security;
create policy transf_lectura on datos_transferencia for select using (es_miembro_activo());
create policy transf_admin on datos_transferencia for all using (es_admin());

-- Precio final de un ticket (IVA incluido, + IVA o exento)
create or replace function precio_final(t tarifas_evento) returns numeric
language sql immutable as $$
  select round(case when t.iva = 'mas_iva' then t.precio * (1 + t.iva_porcentaje / 100) else t.precio end, 2);
$$;

-- Tickets vendidos o reservados por tipo (para "agotado")
create or replace view tickets_vendidos with (security_invoker = off) as
select t.id as tarifa_id, t.evento_id, t.plazas,
       count(i.id) filter (where i.estado in ('pagada', 'oferta', 'pendiente_pago', 'solicitada')) as ocupados
from tarifas_evento t left join inscripciones i on i.tarifa_id = t.id
group by t.id;
grant select on tickets_vendidos to authenticated;

drop function if exists preparar_inscripcion(uuid, uuid, int, uuid, uuid, boolean);
create or replace function preparar_inscripcion(
  p_evento uuid, p_tarifa uuid, p_acompanantes int, p_coche uuid, p_fiscal uuid, p_usar_saldo boolean, p_metodo text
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
  v_ocupados int;
  v_estado estado_inscripcion;
  v_aprobada boolean;
  v_id uuid;
begin
  if v_yo is null or not es_miembro_activo() then raise exception 'sin_permiso'; end if;
  select nivel into v_nivel from perfiles where id = v_yo;
  select * into e from eventos where id = p_evento and publicado;
  if e.id is null then raise exception 'no_existe'; end if;
  if coalesce(e.fecha_fin, e.fecha_inicio) < now() then raise exception 'evento_pasado'; end if;
  select * into t from tarifas_evento where id = p_tarifa and evento_id = p_evento and activo;
  if t.id is null then raise exception 'tarifa_no_valida'; end if;
  if t.solo_nivel is not null and t.solo_nivel <> v_nivel then raise exception 'tarifa_no_valida'; end if;

  select * into v_ins from inscripciones where evento_id = p_evento and perfil_id = v_yo;
  if v_ins.estado in ('pagada', 'lista_espera', 'solicitada') then raise exception 'ya_inscrito'; end if;
  -- Ya aprobada por el equipo: puede pagar aunque la venta haya cerrado
  v_aprobada := v_ins.id is not null and v_ins.aprobada_en is not null and v_ins.tarifa_id = p_tarifa and v_ins.estado in ('pendiente_pago', 'oferta');

  if not v_aprobada then
    if t.venta_inicio is not null and now() < t.venta_inicio then raise exception 'venta_no_abierta'; end if;
    if t.venta_fin is not null and now() > t.venta_fin then raise exception 'venta_cerrada'; end if;
    if t.plazas is not null then
      select count(*) into v_ocupados from inscripciones
       where tarifa_id = t.id and estado in ('pagada', 'oferta', 'pendiente_pago', 'solicitada') and id is distinct from v_ins.id;
      if v_ocupados >= t.plazas then raise exception 'agotado'; end if;
    end if;
  end if;

  p_metodo := coalesce(p_metodo, case when t.pago_tarjeta then 'tarjeta' else 'transferencia' end);
  if (p_metodo = 'tarjeta' and not t.pago_tarjeta) or (p_metodo = 'transferencia' and not t.pago_transferencia)
     or p_metodo not in ('tarjeta', 'transferencia') then raise exception 'metodo_no_valido'; end if;

  p_acompanantes := greatest(coalesce(p_acompanantes, 0), 0);
  select * into a from tarifas_acompanante where evento_id = p_evento order by precio limit 1;
  if p_acompanantes > 0 and (a.id is null or p_acompanantes > a.maximo) then raise exception 'acompanantes_no_validos'; end if;
  if p_coche is not null and not exists (select 1 from coches where id = p_coche and perfil_id = v_yo) then raise exception 'coche_no_valido'; end if;
  if t.con_coche and p_coche is null then raise exception 'falta_coche'; end if;
  if p_fiscal is null or not exists (select 1 from datos_facturacion where id = p_fiscal and perfil_id = v_yo) then raise exception 'falta_fiscal'; end if;

  v_total := precio_final(t) + p_acompanantes * coalesce(a.precio, 0);

  if t.requiere_aprobacion and not v_aprobada then
    v_estado := 'solicitada';                       -- sin cobro hasta que el equipo apruebe
  else
    select coches_libres into v_libres from plazas_evento where evento_id = p_evento;
    if v_aprobada or e.plazas_totales is null or coalesce(v_libres, 1) > 0 then
      v_estado := 'pendiente_pago';
    else
      v_estado := 'lista_espera';
    end if;
  end if;

  if v_estado = 'pendiente_pago' and p_usar_saldo then
    select greatest(least(coalesce(sum(importe), 0), v_total), 0) into v_saldo from movimientos_saldo where perfil_id = v_yo;
  end if;

  if v_ins.id is null then
    insert into inscripciones (evento_id, perfil_id, tarifa_id, acompanantes, importe_total, coche_id, estado,
                               datos_facturacion_id, saldo_usado, metodo_pago, posicion_espera)
    values (p_evento, v_yo, p_tarifa, p_acompanantes, v_total, p_coche, v_estado, p_fiscal, v_saldo, p_metodo,
            case when v_estado = 'lista_espera' then (select coalesce(max(posicion_espera), 0) + 1 from inscripciones where evento_id = p_evento) end)
    returning id into v_id;
  else
    update inscripciones set tarifa_id = p_tarifa, acompanantes = p_acompanantes, importe_total = v_total, coche_id = p_coche,
           estado = case when v_ins.estado = 'oferta' then 'oferta' else v_estado end,
           datos_facturacion_id = p_fiscal, saldo_usado = v_saldo, metodo_pago = p_metodo, stripe_session_id = null,
           motivo_rechazo = null,
           posicion_espera = case when v_estado = 'lista_espera' then coalesce(v_ins.posicion_espera,
             (select coalesce(max(posicion_espera), 0) + 1 from inscripciones where evento_id = p_evento)) end
     where id = v_ins.id
    returning id into v_id;
  end if;

  if v_estado = 'pendiente_pago' and v_total - v_saldo <= 0 then
    perform confirmar_inscripcion(v_id, 'saldo:' || v_id, 0);
  end if;

  return jsonb_build_object(
    'id', v_id,
    'estado', (select estado from inscripciones where id = v_id),
    'metodo', p_metodo,
    'total', v_total,
    'saldo', v_saldo,
    'a_pagar', case when v_estado in ('lista_espera', 'solicitada') then 0 else v_total - v_saldo end,
    'titulo', e.titulo || ' · ' || t.nombre,
    'slug', e.slug
  );
end $$;
revoke all on function preparar_inscripcion(uuid, uuid, int, uuid, uuid, boolean, text) from public, anon;
grant execute on function preparar_inscripcion(uuid, uuid, int, uuid, uuid, boolean, text) to authenticated;

-- Panel: aprobar, rechazar y marcar como pagada (transferencias recibidas)
create or replace function revisar_inscripcion(p_id uuid, p_accion text, p_motivo text default null) returns void
language plpgsql security definer set search_path = public as $$
declare i inscripciones;
begin
  if not es_admin() then raise exception 'sin_permiso'; end if;
  select * into i from inscripciones where id = p_id for update;
  if i.id is null then raise exception 'no_existe'; end if;
  if p_accion = 'aprobar' then
    update inscripciones set estado = 'pendiente_pago', aprobada_en = now(), motivo_rechazo = null,
           aprobada_por = (select id from perfiles where id = auth.uid())
     where id = p_id and estado in ('solicitada', 'rechazada');
  elsif p_accion = 'rechazar' then
    if coalesce(trim(p_motivo), '') = '' then raise exception 'falta_motivo'; end if;
    if i.estado = 'pagada' then raise exception 'ya_pagada'; end if;
    update inscripciones set estado = 'rechazada', motivo_rechazo = trim(p_motivo) where id = p_id;
  elsif p_accion = 'pagada' then
    perform confirmar_inscripcion(p_id, 'manual:' || p_id, i.importe_total - i.saldo_usado);
  elsif p_accion = 'cancelar' then
    update inscripciones set estado = 'cancelada' where id = p_id and estado <> 'pagada';
  else
    raise exception 'accion_no_valida';
  end if;
end $$;
revoke all on function revisar_inscripcion(uuid, text, text) from public, anon;
grant execute on function revisar_inscripcion(uuid, text, text) to authenticated;
