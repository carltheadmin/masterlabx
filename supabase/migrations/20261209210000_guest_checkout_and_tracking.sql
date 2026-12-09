-- MasterLabX: guest checkout, private order tracking, and admin approval messages.
--
-- Before this migration an order could only exist for a signed-in profile:
-- orders.user_id was NOT NULL, receipts.user_id was NOT NULL, and the only way
-- to read an order was /account/orders. This turns ordering into a public flow
-- (full name + Gmail + receipt at checkout) while keeping every order private:
-- the customer reads it through a per-order tracking token, everything else
-- goes through the service-role client on the server.
--
-- Idempotent: safe to re-run.

-- ---------------------------------------------------------------- orders
alter table public.orders
  add column if not exists customer_name text not null default '',
  add column if not exists tracking_token text,
  add column if not exists admin_message text,
  add column if not exists approved_at timestamptz,
  add column if not exists declined_at timestamptz;

-- Guest orders belong to nobody; a linked order keeps its account.
alter table public.orders alter column user_id drop not null;
alter table public.orders drop constraint if exists orders_user_id_fkey;
alter table public.orders add constraint orders_user_id_fkey
  foreign key (user_id) references public.profiles(id) on delete set null;

-- A tracking token is the customer's private key to their own order.
create unique index if not exists orders_tracking_token_key
  on public.orders(tracking_token)
  where tracking_token is not null;
create index if not exists orders_customer_email_idx
  on public.orders(lower(customer_email));
create index if not exists orders_created_idx
  on public.orders(created_at desc);

-- Backfill a token + name for orders created before tracking existed.
update public.orders o
set tracking_token = encode(gen_random_bytes(24), 'base64')
where o.tracking_token is null;

update public.orders o
set customer_name = coalesce(nullif(o.customer_name, ''), p.full_name, '')
from public.profiles p
where p.id = o.user_id
  and (o.customer_name is null or o.customer_name = '');

-- The email a customer typed at checkout is the delivery address.
update public.orders o
set customer_email = coalesce(nullif(o.customer_email, ''), p.email, '')
from public.profiles p
where p.id = o.user_id
  and (o.customer_email is null or o.customer_email = '');

-- -------------------------------------------------------------- receipts
-- Guest orders have no profile, so the uploader is tracked on the order.
alter table public.receipts alter column user_id drop not null;
alter table public.receipts drop constraint if exists receipts_user_id_fkey;
alter table public.receipts add constraint receipts_user_id_fkey
  foreign key (user_id) references public.profiles(id) on delete set null;

-- --------------------------------------------------------------- helpers
create or replace function public.new_order_tracking_token()
returns text language sql volatile as $$
  select encode(gen_random_bytes(24), 'base64');
$$;

-- Guest orders have user_id = NULL, so the "own orders read" policy can never
-- match them: anon and every other customer get nothing. The tracking page
-- reads through the service-role client only after the tracking token checks
-- out (src/lib/orders.ts), and admins keep access through the existing
-- is_admin() policies.

-- Comments on the columns so the admin/DB console is self-explanatory.
comment on column public.orders.customer_name is
  'Full name typed by the customer at checkout (guest orders have no profile).';
comment on column public.orders.customer_email is
  'Gmail address the customer typed at checkout; the manual delivery target.';
comment on column public.orders.tracking_token is
  'Private per-order key used by /order/[code]?t=… to read status without an account.';
comment on column public.orders.admin_message is
  'Custom approval message written by the admin, shown to the customer.';
