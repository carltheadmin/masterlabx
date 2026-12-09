-- MasterLabX store schema
-- Extends the starter tables (profiles, products, orders, notifications, app_settings)
-- without discarding them. Safe to run once on the existing project.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------- categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_fil text not null default '',
  description_en text not null default '',
  description_fil text not null default '',
  sort_order integer not null default 0,
  is_trending boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.categories (slug, name_en, name_fil, description_en, description_fil, sort_order, is_trending)
values
  ('writing-content', 'Writing & Content', 'Pagsusulat at Nilalaman', 'Drafting, editing, and content production workflows.', 'Mga workflow sa pag-draft, pag-edit, at paggawa ng nilalaman.', 10, true),
  ('marketing-social', 'Marketing & Social', 'Marketing at Social', 'Campaigns, captions, and social media planning.', 'Mga campaign, caption, at pagpaplano sa social media.', 20, true),
  ('business-admin', 'Business & Admin', 'Negosyo at Admin', 'Proposals, reports, and day-to-day business tasks.', 'Mga proposal, ulat, at pang-araw-araw na gawain sa negosyo.', 30, true),
  ('creative-design', 'Creative & Design', 'Creative at Disenyo', 'Concepting, copy, and creative direction support.', 'Suporta sa konsepto, copy, at creative direction.', 40, false),
  ('coding-automation', 'Coding & Automation', 'Coding at Automation', 'Development helpers and repeatable automation.', 'Tulong sa development at mga paulit-ulit na automation.', 50, true),
  ('research-study', 'Research & Study', 'Pananaliksik at Pag-aaral', 'Research, summaries, and learning workflows.', 'Pananaliksik, buod, at mga workflow sa pag-aaral.', 60, false)
on conflict (slug) do nothing;

drop trigger if exists categories_updated_at on public.categories;
create trigger categories_updated_at before update on public.categories
for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------ products
alter table public.products
  add column if not exists category_id uuid references public.categories(id) on delete set null,
  add column if not exists name_fil text not null default '',
  add column if not exists short_desc_fil text not null default '',
  add column if not exists full_desc_fil text not null default '',
  add column if not exists features_fil jsonb not null default '[]'::jsonb,
  add column if not exists benefits_fil jsonb not null default '[]'::jsonb,
  add column if not exists banner_alt text not null default '',
  add column if not exists sample_video_url text,
  add column if not exists sample_video_title text not null default '',
  add column if not exists published_at timestamptz,
  add column if not exists created_by uuid references public.profiles(id) on delete set null,
  add column if not exists updated_by uuid references public.profiles(id) on delete set null,
  add column if not exists sales_count integer not null default 0,
  add column if not exists requires_skill_note text not null default '';

-- video_url was the starter column for the single optional public sample video.
update public.products set sample_video_url = video_url where sample_video_url is null and video_url is not null;

alter table public.products alter column category set default null;
alter table public.products drop constraint if exists products_status_check;
alter table public.products add constraint products_status_check
  check (status in ('draft', 'published', 'archived'));
alter table public.products drop constraint if exists products_price_check;
alter table public.products add constraint products_price_check
  check (price_usd >= 0 and (price_php is null or price_php >= 0));

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
for each row execute function public.set_updated_at();

-- previous files are kept as versions so a replacement never loses history
create table if not exists public.product_versions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  changed_by uuid references public.profiles(id) on delete set null,
  version integer not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------------- orders
alter table public.orders
  add column if not exists order_code text,
  add column if not exists product_name text not null default '',
  add column if not exists product_slug text not null default '',
  add column if not exists price_php numeric(12,2),
  add column if not exists price_usd numeric(12,2),
  add column if not exists amount_expected numeric(12,2),
  add column if not exists currency text not null default 'PHP',
  add column if not exists rejection_reason text,
  add column if not exists current_receipt_id uuid,
  add column if not exists verified_by uuid references public.profiles(id) on delete set null,
  add column if not exists verified_at timestamptz,
  add column if not exists delivery_confirmed boolean not null default false,
  add column if not exists delivery_note text,
  add column if not exists customer_email text not null default '',
  add column if not exists updated_at timestamptz not null default now();

alter table public.orders alter column status set default 'pending';
update public.orders set status = 'pending' where status is null;
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'receipt_submitted', 'rejected', 'verified', 'delivered', 'cancelled'));
alter table public.orders alter column product_id drop not null;
alter table public.orders drop constraint if exists orders_product_id_fkey;
alter table public.orders add constraint orders_product_id_fkey
  foreign key (product_id) references public.products(id) on delete set null;

create sequence if not exists public.order_code_seq start 1001;

create or replace function public.assign_order_code()
returns trigger language plpgsql as $$
begin
  if new.order_code is null then
    new.order_code := 'MLX-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.order_code_seq')::text, 5, '0');
  end if;
  return new;
end $$;

drop trigger if exists orders_assign_code on public.orders;
create trigger orders_assign_code before insert on public.orders
for each row execute function public.assign_order_code();

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

create unique index if not exists orders_order_code_key on public.orders(order_code);
create index if not exists orders_user_idx on public.orders(user_id, created_at desc);
create index if not exists orders_status_idx on public.orders(status, created_at desc);
create index if not exists products_status_idx on public.products(status, published_at desc);
create index if not exists products_category_idx on public.products(category_id);

-- ---------------------------------------------------------------- receipts
create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  file_path text not null,
  file_name text not null default '',
  mime_type text not null,
  size_bytes bigint not null default 0,
  amount numeric(12,2) not null,
  currency text not null default 'PHP',
  reference_id text not null default '',
  paid_on date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists receipts_order_idx on public.receipts(order_id, created_at desc);
create index if not exists receipts_user_idx on public.receipts(user_id, created_at desc);

alter table public.orders drop constraint if exists orders_current_receipt_fkey;
alter table public.orders add constraint orders_current_receipt_fkey
  foreign key (current_receipt_id) references public.receipts(id) on delete set null;

create table if not exists public.order_events (
  id bigserial primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role text not null default 'system',
  event text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists order_events_order_idx on public.order_events(order_id, created_at);

-- ------------------------------------------------------------------- faqs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category_en text not null default 'General',
  category_fil text not null default 'Pangkalahatan',
  question_en text not null,
  answer_en text not null,
  question_fil text not null default '',
  answer_fil text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists faqs_updated_at on public.faqs;
create trigger faqs_updated_at before update on public.faqs
for each row execute function public.set_updated_at();

-- ------------------------------------------------------------ notifications
alter table public.notifications
  add column if not exists type text not null default 'general',
  add column if not exists link text,
  add column if not exists order_id uuid references public.orders(id) on delete set null,
  add column if not exists title_fil text not null default '',
  add column if not exists body_fil text not null default '';
create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);

-- ---------------------------------------------------------------- profiles
alter table public.profiles
  add column if not exists email text not null default '',
  add column if not exists locale text not null default 'en',
  add column if not exists is_blocked boolean not null default false,
  add column if not exists notes text not null default '',
  add column if not exists updated_at timestamptz not null default now();

update public.profiles p set email = coalesce(nullif(p.email, ''), u.email, '')
from auth.users u where u.id = p.id and p.email = '';

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, country, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'country', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.sync_profile_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end $$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed after update of email on auth.users
for each row execute function public.sync_profile_email();

-- a customer can never promote themselves or another account
create or replace function public.protect_profile_admin_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.role() <> 'service_role' and not coalesce(public.is_admin(), false) then
    new.role := old.role;
    new.is_blocked := old.is_blocked;
    new.email := old.email;
    new.notes := old.notes;
  end if;
  return new;
end $$;

drop trigger if exists profiles_protect_admin_fields on public.profiles;
create trigger profiles_protect_admin_fields before update on public.profiles
for each row execute function public.protect_profile_admin_fields();

-- ------------------------------------------------------------ rate limiting
create table if not exists public.rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (bucket, window_start)
);
alter table public.rate_limits enable row level security;

create or replace function public.consume_rate_limit(p_bucket text, p_max integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_window timestamptz;
  v_hits integer;
begin
  v_window := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  insert into public.rate_limits (bucket, window_start, hits)
  values (p_bucket, v_window, 1)
  on conflict (bucket, window_start) do update set hits = public.rate_limits.hits + 1
  returning hits into v_hits;
  delete from public.rate_limits where window_start < now() - interval '1 day';
  return v_hits <= p_max;
end $$;

revoke all on public.rate_limits from anon, authenticated;
revoke all on function public.consume_rate_limit(text, integer, integer) from anon, authenticated;

-- --------------------------------------------------------------- audit logs
create table if not exists public.audit_logs (
  id bigserial primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text not null default '',
  action text not null,
  entity text not null default '',
  entity_id text not null default '',
  detail jsonb not null default '{}'::jsonb,
  ip_hash text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_created_idx on public.audit_logs(created_at desc);
alter table public.audit_logs enable row level security;

-- ---------------------------------------------------------------- functions
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not is_blocked);
$$;

create or replace function public.has_purchased(p_product_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.orders o
    where o.user_id = auth.uid()
      and o.product_id = p_product_id
      and o.status in ('verified', 'delivered')
  );
$$;

-- --------------------------------------------------------------------- RLS
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.receipts enable row level security;
alter table public.order_events enable row level security;
alter table public.faqs enable row level security;
alter table public.notifications enable row level security;
alter table public.profiles enable row level security;
alter table public.app_settings enable row level security;
alter table public.product_versions enable row level security;

drop policy if exists "products public read" on public.products;
drop policy if exists "public reads published" on public.products;
create policy "products public read" on public.products for select
  using (status = 'published' or public.is_admin());
drop policy if exists "admin writes products" on public.products;
create policy "admin writes products" on public.products for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select
  using (is_active or public.is_admin());
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "faqs public read" on public.faqs;
create policy "faqs public read" on public.faqs for select
  using (is_published or public.is_admin());
drop policy if exists "faqs admin write" on public.faqs;
create policy "faqs admin write" on public.faqs for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own orders read" on public.orders;
drop policy if exists "own order create" on public.orders;
drop policy if exists "admin updates orders" on public.orders;
create policy "own orders read" on public.orders for select
  using (user_id = auth.uid() or public.is_admin());
create policy "admin writes orders" on public.orders for all
  using (public.is_admin()) with check (public.is_admin());
-- customers never write orders directly; server actions validate ownership.

drop policy if exists "own receipts read" on public.receipts;
create policy "own receipts read" on public.receipts for select
  using (user_id = auth.uid() or public.is_admin());
create policy "admin writes receipts" on public.receipts for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own order events read" on public.order_events;
create policy "own order events read" on public.order_events for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy "admin writes order events" on public.order_events for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own notifications" on public.notifications;
drop policy if exists "own notifications mark read";
drop policy if exists "admin notifications";
create policy "own notifications read" on public.notifications for select
  using (user_id = auth.uid() or public.is_admin());
create policy "own notifications update" on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "admin notifications" on public.notifications for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own profile read" on public.profiles;
drop policy if exists "own profile update";
create policy "own profile read" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy "admin writes profiles" on public.profiles for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public settings read" on public.app_settings;
create policy "content settings read" on public.app_settings for select
  using (key = 'content' or public.is_admin());
drop policy if exists "admin settings write" on public.app_settings;
create policy "admin settings write" on public.app_settings for all
  using (public.is_admin()) with check (public.is_admin());

create policy "admin reads product versions" on public.product_versions for select
  using (public.is_admin());
create policy "admin writes product versions" on public.product_versions for all
  using (public.is_admin()) with check (public.is_admin());

alter table public.audit_logs enable row level security;
drop policy if exists "admin reads audit logs" on public.audit_logs;
create policy "admin reads audit logs" on public.audit_logs for select
  using (public.is_admin());

-- ------------------------------------------------------------ storage rules
update storage.buckets set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/png','image/jpeg','image/webp','image/avif']
  where id = 'banners';
update storage.buckets set public = false, file_size_limit = 52428800,
  allowed_mime_types = array['application/pdf','application/zip','application/x-zip-compressed','text/plain','text/markdown','video/mp4','video/webm','video/quicktime','application/octet-stream']
  where id = 'product-files';
update storage.buckets set public = false, file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','application/pdf']
  where id = 'receipts';

drop policy if exists "masterlabx admin read assets" on storage.objects;
drop policy if exists "masterlabx admin update assets" on storage.objects;
drop policy if exists "masterlabx admin upload assets" on storage.objects;
drop policy if exists "banners public read" on storage.objects;
create policy "banners public read" on storage.objects for select
  using (bucket_id = 'banners');
create policy "admin storage read" on storage.objects for select
  using (bucket_id in ('banners','product-files','receipts') and public.is_admin());
create policy "admin storage write" on storage.objects for insert
  with check (bucket_id in ('banners','product-files','receipts') and public.is_admin());
create policy "admin storage update" on storage.objects for update
  using (bucket_id in ('banners','product-files','receipts') and public.is_admin());
create policy "admin storage delete" on storage.objects for delete
  using (bucket_id in ('banners','product-files','receipts') and public.is_admin());

-- customers read their own receipt objects only through authorised server routes;
-- no direct storage policy is granted for the receipts bucket.
