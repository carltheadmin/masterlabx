-- Admin-controlled digital delivery data and idempotent email dispatch state.
-- Delivery links are kept separate from payment approval data and are exposed
-- to customers only after an email has been sent and the order is delivered.

-- These legacy fulfillment fields are referenced by the existing customer/admin
-- order views but are not declared in every installation's initial migration.
alter table public.orders
  add column if not exists delivered_at timestamptz,
  add column if not exists delivered_by uuid references public.profiles(id) on delete set null;

create table if not exists public.order_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  message text not null,
  drive_folder_url text not null,
  additional_links jsonb not null default '[]'::jsonb check (jsonb_typeof(additional_links) = 'array'),
  email_status text not null default 'draft' check (email_status in ('draft', 'sending', 'sent', 'failed')),
  send_generation integer not null default 0 check (send_generation >= 0),
  send_attempt integer not null default 0 check (send_attempt >= 0),
  last_request_key uuid,
  last_error text,
  last_email_id text,
  sent_message text,
  sent_drive_folder_url text,
  sent_additional_links jsonb not null default '[]'::jsonb check (jsonb_typeof(sent_additional_links) = 'array'),
  sent_at timestamptz,
  sent_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists order_deliveries_status_idx on public.order_deliveries(email_status, updated_at);
drop trigger if exists order_deliveries_updated_at on public.order_deliveries;
create trigger order_deliveries_updated_at before update on public.order_deliveries
for each row execute function public.set_updated_at();

alter table public.order_deliveries enable row level security;
drop policy if exists "admins manage order deliveries" on public.order_deliveries;
create policy "admins manage order deliveries" on public.order_deliveries for all
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "customers read sent order deliveries" on public.order_deliveries;
create policy "customers read sent order deliveries" on public.order_deliveries for select
  using (
    sent_at is not null
    and exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.status = 'delivered'
        and (o.user_id = auth.uid() or lower(o.account_email) = lower(auth.jwt()->>'email') or lower(o.customer_email) = lower(auth.jwt()->>'email'))
    )
  );

-- Row-level security controls which row is visible, but column privileges are
-- also required so a customer cannot inspect a newer unsent edit after a failed
-- resend. All server-side admin reads use the service role; customer reads get
-- only the immutable snapshot of the last successful send.
revoke all on public.order_deliveries from anon, authenticated;
grant select (id, order_id, sent_message, sent_drive_folder_url, sent_additional_links, email_status, sent_at)
  on public.order_deliveries to authenticated;

-- Order-event rows are normally customer-readable. Delivery audit payloads can
-- contain unsent private links, so keep those events admin-only; customers get
-- the sent snapshot through the guarded order_deliveries policy above.
drop policy if exists "own order events read" on public.order_events;
create policy "own order events read" on public.order_events for select
  using (
    event not in ('delivery_info_saved', 'delivery_email_failed', 'delivery_sent', 'delivery_resent')
    and exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- Serialize send attempts and persist delivery content before contacting the
-- email provider. The stable generation is also the Resend idempotency scope.
create or replace function public.begin_order_delivery(
  p_order_id uuid,
  p_actor_id uuid,
  p_request_key uuid,
  p_message text,
  p_drive_folder_url text,
  p_additional_links jsonb,
  p_resend boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_order record;
  v_delivery public.order_deliveries%rowtype;
  v_same_content boolean := false;
  v_generation integer;
  v_attempt integer;
  v_delivery_id uuid;
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = p_actor_id and p.role = 'admin' and coalesce(p.is_blocked, false) = false
  ) then
    raise exception 'admin_required';
  end if;

  if coalesce(length(trim(p_message)), 0) < 10 or length(p_message) > 4000 then
    raise exception 'invalid_delivery_message';
  end if;
  if p_drive_folder_url !~ '^https://drive\.google\.com/drive/folders/[A-Za-z0-9_-]+([?].*)?$' then
    raise exception 'invalid_drive_folder_url';
  end if;
  if jsonb_typeof(coalesce(p_additional_links, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_additional_links, '[]'::jsonb)) > 8 then
    raise exception 'invalid_additional_links';
  end if;

  select id, order_code, product_name, customer_name, customer_email, status
    into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'order_not_found'; end if;
  if v_order.status not in ('verified', 'delivered') then raise exception 'payment_not_approved'; end if;
  if coalesce(trim(v_order.customer_email), '') = '' then raise exception 'missing_customer_email'; end if;

  if p_request_key is null then raise exception 'missing_request_key'; end if;
  select * into v_delivery from public.order_deliveries where order_id = p_order_id for update;
  if found then
    if v_delivery.last_request_key = p_request_key and v_delivery.email_status = 'sent' then
      return jsonb_build_object('already_completed', true, 'delivery_id', v_delivery.id, 'generation', v_delivery.send_generation,
        'attempt', v_delivery.send_attempt, 'order_code', v_order.order_code, 'product_name', v_order.product_name,
        'customer_name', v_order.customer_name, 'customer_email', v_order.customer_email, 'first_delivery', false);
    end if;
    if v_delivery.email_status = 'sending' and v_delivery.updated_at > now() - interval '10 minutes' then
      raise exception 'delivery_send_in_progress';
    end if;
    v_same_content := v_delivery.message = p_message
      and v_delivery.drive_folder_url = p_drive_folder_url
      and v_delivery.additional_links = coalesce(p_additional_links, '[]'::jsonb);
    if v_delivery.email_status = 'sent' and v_same_content and not p_resend then
      raise exception 'delivery_already_sent';
    end if;
    v_generation := v_delivery.send_generation;
    if not v_same_content or (v_delivery.email_status = 'sent' and p_resend) then
      v_generation := v_generation + 1;
    end if;
    if v_generation < 1 then v_generation := 1; end if;
    v_attempt := v_delivery.send_attempt + 1;
    update public.order_deliveries
       set message = p_message,
           drive_folder_url = p_drive_folder_url,
           additional_links = coalesce(p_additional_links, '[]'::jsonb),
           email_status = 'sending',
           send_generation = v_generation,
           send_attempt = v_attempt,
           last_request_key = p_request_key,
           last_error = null,
           updated_at = now()
     where id = v_delivery.id
     returning id into v_delivery_id;
  else
    v_generation := 1;
    v_attempt := 1;
    insert into public.order_deliveries(order_id, message, drive_folder_url, additional_links, email_status, send_generation, send_attempt, last_request_key)
    values (p_order_id, p_message, p_drive_folder_url, coalesce(p_additional_links, '[]'::jsonb), 'sending', v_generation, v_attempt, p_request_key)
    returning id into v_delivery_id;
  end if;

  insert into public.order_events(order_id, actor_id, actor_role, event, detail)
  values (
    p_order_id, p_actor_id, 'admin', 'delivery_info_saved',
    jsonb_build_object('delivery_id', v_delivery_id, 'generation', v_generation, 'attempt', v_attempt,
      'message', p_message, 'drive_folder_url', p_drive_folder_url, 'additional_links', coalesce(p_additional_links, '[]'::jsonb))
  );

  return jsonb_build_object(
    'delivery_id', v_delivery_id,
    'generation', v_generation,
    'attempt', v_attempt,
    'order_code', v_order.order_code,
    'product_name', v_order.product_name,
    'customer_name', v_order.customer_name,
    'customer_email', v_order.customer_email,
    'first_delivery', v_order.status = 'verified'
  );
end;
$$;

create or replace function public.complete_order_delivery(
  p_order_id uuid,
  p_delivery_id uuid,
  p_actor_id uuid,
  p_generation integer,
  p_email_id text
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_order record;
  v_delivery public.order_deliveries%rowtype;
  v_first_delivery boolean;
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = p_actor_id and p.role = 'admin' and coalesce(p.is_blocked, false) = false
  ) then raise exception 'admin_required'; end if;

  select id, order_code, product_name, customer_email, status into v_order
    from public.orders where id = p_order_id for update;
  if not found then raise exception 'order_not_found'; end if;
  select * into v_delivery from public.order_deliveries
    where id = p_delivery_id and order_id = p_order_id for update;
  if not found or v_delivery.email_status <> 'sending' or v_delivery.send_generation <> p_generation then
    raise exception 'delivery_attempt_mismatch';
  end if;

  v_first_delivery := v_order.status = 'verified';
  if v_order.status not in ('verified', 'delivered') then raise exception 'payment_not_approved'; end if;

  update public.order_deliveries
     set email_status = 'sent', sent_at = now(), sent_by = p_actor_id,
         sent_message = v_delivery.message, sent_drive_folder_url = v_delivery.drive_folder_url,
         sent_additional_links = v_delivery.additional_links,
         last_error = null, last_email_id = p_email_id, updated_at = now()
   where id = v_delivery.id;
  update public.orders
     set status = 'delivered', delivered_at = coalesce(delivered_at, now()),
         delivered_by = p_actor_id, delivery_confirmed = true
   where id = p_order_id;

  insert into public.order_events(order_id, actor_id, actor_role, event, detail)
  values (
    p_order_id, p_actor_id, 'admin',
    case when v_first_delivery then 'delivery_sent' else 'delivery_resent' end,
    jsonb_build_object('delivery_id', v_delivery.id, 'generation', p_generation, 'attempt', v_delivery.send_attempt,
      'sent_at', now(), 'email_id', p_email_id, 'recipient', v_order.customer_email,
      'message', v_delivery.message, 'drive_folder_url', v_delivery.drive_folder_url,
      'additional_links', v_delivery.additional_links)
  );

  return jsonb_build_object('first_delivery', v_first_delivery, 'sent_at', now());
end;
$$;

create or replace function public.fail_order_delivery(
  p_order_id uuid,
  p_delivery_id uuid,
  p_actor_id uuid,
  p_generation integer,
  p_error text
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_delivery public.order_deliveries%rowtype;
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = p_actor_id and p.role = 'admin' and coalesce(p.is_blocked, false) = false
  ) then raise exception 'admin_required'; end if;
  select * into v_delivery from public.order_deliveries
    where id = p_delivery_id and order_id = p_order_id for update;
  if not found or v_delivery.email_status <> 'sending' or v_delivery.send_generation <> p_generation then
    raise exception 'delivery_attempt_mismatch';
  end if;

  update public.order_deliveries
     set email_status = 'failed', last_error = left(coalesce(p_error, 'Email sending failed'), 1000), updated_at = now()
   where id = v_delivery.id;
  insert into public.order_events(order_id, actor_id, actor_role, event, detail)
  values (p_order_id, p_actor_id, 'admin', 'delivery_email_failed',
    jsonb_build_object('delivery_id', v_delivery.id, 'generation', p_generation, 'attempt', v_delivery.send_attempt,
      'error', left(coalesce(p_error, 'Email sending failed'), 500)));
end;
$$;

revoke all on function public.begin_order_delivery(uuid, uuid, uuid, text, text, jsonb, boolean) from public, anon, authenticated;
revoke all on function public.complete_order_delivery(uuid, uuid, uuid, integer, text) from public, anon, authenticated;
revoke all on function public.fail_order_delivery(uuid, uuid, uuid, integer, text) from public, anon, authenticated;
grant execute on function public.begin_order_delivery(uuid, uuid, uuid, text, text, jsonb, boolean) to service_role;
grant execute on function public.complete_order_delivery(uuid, uuid, uuid, integer, text) to service_role;
grant execute on function public.fail_order_delivery(uuid, uuid, uuid, integer, text) to service_role;
