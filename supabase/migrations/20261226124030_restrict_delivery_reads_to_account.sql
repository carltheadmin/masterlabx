-- Direct table access must rely on the authenticated account ID. Guest orders
-- are looked up by the server only after it confirms the auth email is verified.
drop policy if exists "customers read sent order deliveries" on public.order_deliveries;
create policy "customers read sent order deliveries" on public.order_deliveries for select
  using (
    sent_at is not null
    and exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.status = 'delivered'
        and o.user_id = auth.uid()
    )
  );
