-- Coming-soon catalog entries, per-customer completed purchase guard, and
-- anonymous community announcements with private per-user read state.
-- Additive: preserves existing products, orders, and private notifications.

alter table public.products
  add column if not exists expected_release_date date;

alter table public.products drop constraint if exists products_status_check;
alter table public.products add constraint products_status_check
  check (status in ('draft', 'published', 'coming_soon', 'archived'));

-- Public catalog rows are either live for purchase or explicitly upcoming.
drop policy if exists "products public read" on public.products;
drop policy if exists "public reads published" on public.products;
create policy "products public read" on public.products for select
  using (status in ('published', 'coming_soon') or public.is_admin());

-- An order is a completed purchase only after manual payment approval. Pending,
-- rejected, and unpaid orders remain retryable. Email identity is normalized so
-- a guest order later claimed by its verified account remains the same customer.
create unique index if not exists orders_one_approved_purchase_per_product_customer
  on public.orders (
    product_id,
    lower(coalesce(nullif(btrim(account_email), ''), nullif(btrim(customer_email), '')))
  )
  where product_id is not null and status in ('verified', 'delivered');

-- A signed-in account remains the same customer even if its delivery address changes.
create unique index if not exists orders_one_approved_purchase_per_product_user
  on public.orders (product_id, user_id)
  where product_id is not null and user_id is not null and status in ('verified', 'delivered');

create table if not exists public.store_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 3 and 120),
  message text not null check (length(trim(message)) between 10 and 4000),
  category text not null default 'General' check (length(trim(category)) between 1 and 40),
  idempotency_key uuid not null unique,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);
create index if not exists store_announcements_created_idx
  on public.store_announcements(created_at desc);

create table if not exists public.store_announcement_reads (
  announcement_id uuid not null references public.store_announcements(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (announcement_id, user_id)
);
create index if not exists store_announcement_reads_user_idx
  on public.store_announcement_reads(user_id, read_at);

alter table public.store_announcements enable row level security;
alter table public.store_announcement_reads enable row level security;

drop policy if exists "authenticated read store announcements" on public.store_announcements;
create policy "authenticated read store announcements" on public.store_announcements
  for select to authenticated using (true);
drop policy if exists "admins manage store announcements" on public.store_announcements;
create policy "admins manage store announcements" on public.store_announcements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "customers read own announcement states" on public.store_announcement_reads;
create policy "customers read own announcement states" on public.store_announcement_reads
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "customers update own announcement states" on public.store_announcement_reads;
create policy "customers update own announcement states" on public.store_announcement_reads
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "admins manage announcement states" on public.store_announcement_reads;
create policy "admins manage announcement states" on public.store_announcement_reads
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Admin-only server RPC. The unique form key makes repeat POSTs idempotent;
-- recipient IDs remain private in the read-state table and are never returned.
create or replace function public.send_store_announcement(
  p_actor_id uuid,
  p_idempotency_key uuid,
  p_title text,
  p_message text,
  p_category text
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_id uuid;
  v_created boolean := false;
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = p_actor_id and p.role = 'admin' and coalesce(p.is_blocked, false) = false
  ) then raise exception 'admin_required'; end if;
  if p_idempotency_key is null then raise exception 'missing_idempotency_key'; end if;
  if length(trim(coalesce(p_title, ''))) not between 3 and 120 then raise exception 'invalid_title'; end if;
  if length(trim(coalesce(p_message, ''))) not between 10 and 4000 then raise exception 'invalid_message'; end if;
  if length(trim(coalesce(p_category, 'General'))) not between 1 and 40 then raise exception 'invalid_category'; end if;

  insert into public.store_announcements(id, title, message, category, idempotency_key, created_by)
  values (gen_random_uuid(), trim(p_title), trim(p_message), coalesce(nullif(trim(p_category), ''), 'General'), p_idempotency_key, p_actor_id)
  on conflict (idempotency_key) do nothing
  returning id into v_id;

  if v_id is not null then
    v_created := true;
    insert into public.store_announcement_reads(announcement_id, user_id)
    select v_id, p.id
      from public.profiles p
     where p.role = 'customer' and coalesce(p.is_blocked, false) = false
    on conflict (announcement_id, user_id) do nothing;
  else
    select id into v_id from public.store_announcements where idempotency_key = p_idempotency_key;
  end if;

  return jsonb_build_object('id', v_id, 'created', v_created);
end;
$$;

revoke all on function public.send_store_announcement(uuid, uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.send_store_announcement(uuid, uuid, text, text, text) to service_role;
