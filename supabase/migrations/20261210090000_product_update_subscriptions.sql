-- Additive product-update mailing list and durable outbox. Existing checkout,
-- order, product, and authentication tables are intentionally unchanged.
alter table public.products
  add column if not exists notify_product_updates boolean not null default true;

create table if not exists public.product_update_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  email_normalized text generated always as (lower(btrim(email))) stored,
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  constraint product_update_subscribers_email_format check (email_normalized ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  constraint product_update_subscribers_email_unique unique (email_normalized)
);

create table if not exists public.product_notification_campaigns (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique,
  product_snapshot jsonb not null,
  notifications_enabled boolean not null,
  status text not null check (status in ('disabled','queued','sending','sent','partial','failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.product_notification_campaigns(id) on delete cascade,
  subscriber_id uuid references public.product_update_subscribers(id) on delete set null,
  recipient_email text not null,
  unsubscribe_token uuid not null,
  status text not null default 'pending' check (status in ('pending','sending','sent','failed')),
  attempts integer not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz,
  claimed_at timestamptz,
  constraint product_notification_delivery_unique unique (campaign_id, recipient_email)
);

create index if not exists product_notification_deliveries_queue_idx
  on public.product_notification_deliveries(status, created_at);
create index if not exists product_notification_deliveries_campaign_idx
  on public.product_notification_deliveries(campaign_id, status);

alter table public.product_update_subscribers enable row level security;
alter table public.product_notification_campaigns enable row level security;
alter table public.product_notification_deliveries enable row level security;

-- No anon/authenticated policies: visitor writes and all reads go through
-- validated server actions and the service-role client only.
revoke all on public.product_update_subscribers from anon, authenticated;
revoke all on public.product_notification_campaigns from anon, authenticated;
revoke all on public.product_notification_deliveries from anon, authenticated;
grant all on public.product_update_subscribers to service_role;
grant all on public.product_notification_campaigns to service_role;
grant all on public.product_notification_deliveries to service_role;

create or replace function public.queue_product_notification(
  p_product_id uuid,
  p_product_snapshot jsonb,
  p_enabled boolean
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  campaign uuid;
  inserted_campaign uuid;
  delivery_count integer;
begin
  insert into public.product_notification_campaigns(product_id, product_snapshot, notifications_enabled, status)
  values (p_product_id, p_product_snapshot, p_enabled, case when p_enabled then 'queued' else 'disabled' end)
  on conflict (product_id) do nothing
  returning id into inserted_campaign;

  if inserted_campaign is null then
    select id into campaign from public.product_notification_campaigns where product_id = p_product_id;
    return campaign;
  end if;
  campaign := inserted_campaign;

  if p_enabled then
    insert into public.product_notification_deliveries(campaign_id, subscriber_id, recipient_email, unsubscribe_token)
    select campaign, s.id, s.email_normalized, s.unsubscribe_token
    from public.product_update_subscribers s
    where s.unsubscribed_at is null
    on conflict (campaign_id, recipient_email) do nothing;

    get diagnostics delivery_count = row_count;
    if delivery_count = 0 then
      update public.product_notification_campaigns set status = 'sent', updated_at = now() where id = campaign;
    end if;
  end if;

  return campaign;
end;
$$;

create or replace function public.claim_product_notification_deliveries(p_limit integer default 25)
returns table (
  delivery_id uuid,
  campaign_id uuid,
  recipient_email text,
  unsubscribe_token uuid,
  product_snapshot jsonb,
  attempts integer
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  with candidates as (
    select d.id
    from public.product_notification_deliveries d
    where d.status in ('pending','failed')
       or (d.status = 'sending' and d.claimed_at < now() - interval '10 minutes')
    order by d.created_at
    for update skip locked
    limit greatest(1, least(coalesce(p_limit, 25), 100))
  ), claimed as (
    update public.product_notification_deliveries d
    set status = 'sending', attempts = d.attempts + 1, claimed_at = now(), updated_at = now()
    from candidates c
    where d.id = c.id
    returning d.id, d.campaign_id, d.recipient_email, d.unsubscribe_token, d.attempts
  )
  select c.id, c.campaign_id, c.recipient_email, c.unsubscribe_token,
         cp.product_snapshot, c.attempts
  from claimed c
  join public.product_notification_campaigns cp on cp.id = c.campaign_id;
end;
$$;

create or replace function public.finish_product_notification_delivery(
  p_delivery_id uuid,
  p_success boolean,
  p_error text default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  campaign uuid;
begin
  update public.product_notification_deliveries
  set status = case when p_success then 'sent' else 'failed' end,
      sent_at = case when p_success then now() else sent_at end,
      last_error = case when p_success then null else left(coalesce(p_error, 'Email delivery failed.'), 500) end,
      updated_at = now()
  where id = p_delivery_id
  returning campaign_id into campaign;

  if campaign is null then return; end if;

  update public.product_notification_campaigns cp
  set status = case
        when exists (select 1 from public.product_notification_deliveries d where d.campaign_id = campaign and d.status in ('pending','sending')) then 'sending'
        when exists (select 1 from public.product_notification_deliveries d where d.campaign_id = campaign and d.status = 'failed')
          and exists (select 1 from public.product_notification_deliveries d where d.campaign_id = campaign and d.status = 'sent') then 'partial'
        when exists (select 1 from public.product_notification_deliveries d where d.campaign_id = campaign and d.status = 'failed') then 'failed'
        else 'sent'
      end,
      updated_at = now()
  where cp.id = campaign;
end;
$$;

revoke all on function public.queue_product_notification(uuid, jsonb, boolean) from public, anon, authenticated;
revoke all on function public.claim_product_notification_deliveries(integer) from public, anon, authenticated;
revoke all on function public.finish_product_notification_delivery(uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.queue_product_notification(uuid, jsonb, boolean) to service_role;
grant execute on function public.claim_product_notification_deliveries(integer) to service_role;

-- Queue exactly once, in the same transaction as the first transition to
-- Published. Repeated saves and unpublish/republish cannot duplicate a campaign.
create or replace function public.enqueue_product_update_on_publish()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  snapshot jsonb;
begin
  if new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    snapshot := jsonb_build_object(
      'name', new.name,
      'short_desc', new.short_desc,
      'slug', new.slug,
      'banner_path', new.banner_path,
      'is_free', new.is_free,
      'price_php', new.price_php,
      'price_usd', new.price_usd
    );
    perform public.queue_product_notification(new.id, snapshot, coalesce(new.notify_product_updates, true));
  end if;
  return new;
end;
$$;

drop trigger if exists product_update_notification_on_publish on public.products;
create trigger product_update_notification_on_publish
after insert or update of status on public.products
for each row execute function public.enqueue_product_update_on_publish();
revoke all on function public.enqueue_product_update_on_publish() from public, anon, authenticated;
grant execute on function public.enqueue_product_update_on_publish() to service_role;
grant execute on function public.finish_product_notification_delivery(uuid, boolean, text) to service_role;
