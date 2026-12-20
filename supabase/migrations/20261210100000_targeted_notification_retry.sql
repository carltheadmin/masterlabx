-- Allow an admin retry to claim only the selected campaign. The scheduled
-- worker still passes NULL to drain the global queue.
drop function if exists public.claim_product_notification_deliveries(integer);

create or replace function public.claim_product_notification_deliveries(
  p_limit integer default 25,
  p_campaign_id uuid default null
)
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
    where (p_campaign_id is null or d.campaign_id = p_campaign_id)
      and (
        d.status in ('pending','failed')
        or (d.status = 'sending' and d.claimed_at < now() - interval '10 minutes')
      )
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

revoke all on function public.claim_product_notification_deliveries(integer, uuid) from public, anon, authenticated;
grant execute on function public.claim_product_notification_deliveries(integer, uuid) to service_role;
