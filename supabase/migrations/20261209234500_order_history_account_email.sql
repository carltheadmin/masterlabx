-- MasterLabX: make a customer's order history complete and self-healing.
--
-- Symptoms this fixes (reported from the live site):
--   * /account showed 0 orders in every tile and /account/orders was empty even
--     though a "Order placed MLX-2026-01005" notification existed.
--   * The same Gmail could order as a guest and then sign in and see nothing,
--     because an order was only "yours" when orders.user_id matched your profile.
--
-- The order now records the account email at checkout (account_email) in
-- addition to the delivery Gmail (customer_email, which the customer may type
-- differently). Reads match on ownership OR either email, so orders are never
-- lost, and claim_guest_orders links them permanently when the emails agree.
--
-- Nothing is deleted. Idempotent: safe to re-run.

alter table public.orders
  add column if not exists account_email text;

comment on column public.orders.account_email is
  'Lower-cased email of the signed-in account that placed the order. NULL for guest checkout. Used to attach orders to an account history.';

create index if not exists orders_account_email_idx
  on public.orders(lower(account_email))
  where account_email is not null;

-- Backfill for orders placed before this column existed.
update public.orders o
set account_email = lower(p.email)
from public.profiles p
where p.id = o.user_id
  and (o.account_email is null or o.account_email = '');

update public.orders o
set account_email = lower(o.customer_email)
where o.account_email is null
  and coalesce(o.customer_email, '') <> '';

-- Claiming a guest order now also proves ownership through the account email,
-- fills in a missing customer_name, and links its receipts. Returns the number
-- of orders linked.
create or replace function public.claim_guest_orders(p_email text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_count integer := 0;
begin
  if v_uid is null or coalesce(p_email, '') = '' then
    return 0;
  end if;

  with claimed as (
    update public.orders o
       set user_id = v_uid,
           account_email = lower(p_email),
           customer_name = case
             when coalesce(o.customer_name, '') = '' then coalesce((select full_name from public.profiles where id = v_uid), '')
             else o.customer_name
           end
     where (o.user_id is null or o.user_id = v_uid)
       and (
         lower(o.customer_email) = lower(p_email)
         or lower(o.account_email) = lower(p_email)
       )
    returning 1
  )
  select count(*) into v_count from claimed;

  update public.receipts r
     set user_id = v_uid
   where r.user_id is null
     and r.order_id in (select o.id from public.orders o where o.user_id = v_uid);

  return v_count;
end;
$$;

revoke all on function public.claim_guest_orders(text) from public;
grant execute on function public.claim_guest_orders(text) to authenticated;
