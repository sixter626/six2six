-- Pagos de la Membership Anual con Stripe.
-- Alta: matrícula (62,60 €) = primer año de Membership (26,26 €) + saldo para eventos (36,34 €).
-- Renovación: 26,26 € al año, automática, cancelable desde la app (portal de Stripe).
-- Sixter Insider no paga ni entra en la app.

create table precios_membership (
  nivel        nivel_miembro primary key,
  cuota_anual  numeric(10,2) not null,
  matricula    numeric(10,2) not null,   -- primer pago; lo que exceda la cuota va a saldo
  updated_at   timestamptz not null default now()
);
insert into precios_membership (nivel, cuota_anual, matricula) values ('sixter', 26.26, 62.60)
on conflict (nivel) do nothing;
alter table precios_membership enable row level security;
create policy precios_lectura on precios_membership for select using (true);
create policy precios_admin on precios_membership for all using (es_admin());

-- Saldo para eventos: cada movimiento suma (+) o gasta (−).
create table movimientos_saldo (
  id             uuid primary key default gen_random_uuid(),
  perfil_id      uuid not null references perfiles on delete cascade,
  importe        numeric(10,2) not null,
  concepto       text not null,
  membership_id  uuid references memberships,
  inscripcion_id uuid references inscripciones,
  stripe_ref     text unique,
  created_at     timestamptz not null default now()
);
create index on movimientos_saldo (perfil_id);
alter table movimientos_saldo enable row level security;
create policy saldo_lectura on movimientos_saldo for select using (perfil_id = auth.uid() or es_admin());
create policy saldo_admin on movimientos_saldo for all using (es_admin());

create or replace function mi_saldo() returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce(sum(importe), 0) from movimientos_saldo where perfil_id = auth.uid();
$$;
grant execute on function mi_saldo() to authenticated;

create unique index if not exists memberships_stripe_payment on memberships (stripe_payment_id) where stripe_payment_id is not null;

-- Lo llama el webhook de Stripe (Edge Function, service role) cuando se cobra una factura.
-- Idempotente: si Stripe reenvía el aviso, no duplica nada.
create or replace function registrar_pago_membership(
  p_perfil uuid, p_inicio date, p_fin date, p_importe numeric,
  p_primera boolean, p_pago text, p_suscripcion text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_nivel nivel_miembro;
  v_cuota numeric;
begin
  select id into v_id from memberships where stripe_payment_id = p_pago;
  if v_id is not null then return v_id; end if;

  select nivel into v_nivel from perfiles where id = p_perfil;
  if v_nivel is null then raise exception 'no_existe'; end if;
  select cuota_anual into v_cuota from precios_membership where nivel = v_nivel;

  insert into memberships (perfil_id, nivel, periodo_inicio, periodo_fin, importe, estado, renovacion_auto,
                           datos_facturacion_id, stripe_payment_id, stripe_subscription_id)
  values (p_perfil, v_nivel, p_inicio, p_fin,
          case when p_primera then least(p_importe, coalesce(v_cuota, p_importe)) else p_importe end,
          'pendiente', true,
          (select id from datos_facturacion where perfil_id = p_perfil order by predeterminado desc, created_at desc limit 1),
          p_pago, p_suscripcion)
  returning id into v_id;
  perform activar_membership(v_id);

  if p_primera and p_importe > coalesce(v_cuota, p_importe) then
    insert into movimientos_saldo (perfil_id, importe, concepto, membership_id, stripe_ref)
    values (p_perfil, p_importe - v_cuota, 'Saldo de la matrícula', v_id, p_pago)
    on conflict (stripe_ref) do nothing;
  end if;
  return v_id;
end $$;
revoke all on function registrar_pago_membership(uuid, date, date, numeric, boolean, text, text) from public, anon, authenticated;
grant execute on function registrar_pago_membership(uuid, date, date, numeric, boolean, text, text) to service_role;

-- Renovación automática activada o cancelada (desde el portal de Stripe).
create or replace function actualizar_renovacion(p_suscripcion text, p_auto boolean) returns void
language sql security definer set search_path = public as $$
  update memberships set renovacion_auto = p_auto where stripe_subscription_id = p_suscripcion;
$$;
revoke all on function actualizar_renovacion(text, boolean) from public, anon, authenticated;
grant execute on function actualizar_renovacion(text, boolean) to service_role;
