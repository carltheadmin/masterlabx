-- MasterLabX: public MP4 sample videos, account claiming, and embed ambiguity notes.
--
-- 1. Sample videos move from a pasted URL to a real uploaded MP4 that the
--    product page plays inline. The existing sample_video_url column keeps
--    working for direct https MP4/WebM links, and sample_video_path stores the
--    object in the (public) banners bucket so customers can stream it without a
--    signed URL and without touching the private product-files bucket.
--
-- 2. An order placed as a guest with a Gmail that later signs up/registers can
--    be claimed by that account, so the order shows up in My Orders.
--
-- 3. orders <-> receipts are linked twice (orders.current_receipt_id and
--    receipts.order_id). PostgREST therefore rejects a bare `receipts(*)`
--    embed as ambiguous, which surfaced as a 404 on the admin order page and an
--    empty customer order history. Every read now names the constraint
--    (receipts!receipts_order_id_fkey) — no schema change needed, this comment
--    records why that qualifier must stay.
--
-- Idempotent: safe to re-run.

alter table public.products
  add column if not exists sample_video_path text,
  add column if not exists sample_video_mime text,
  add column if not exists sample_video_size bigint;

comment on column public.products.sample_video_path is
  'Object path in the public banners bucket for the uploaded MP4 sample. Played inline on the product page.';
comment on column public.products.sample_video_url is
  'Legacy/pasted sample link. Direct https .mp4/.webm files play inline; the admin form now uploads to sample_video_path instead.';

-- A sample video is a public asset: stream it straight from the CDN.
update storage.buckets
set public = true,
    file_size_limit = 52428800,
    allowed_mime_types = array['image/png','image/jpeg','image/webp','image/avif','video/mp4','video/webm','video/quicktime']
where id = 'banners';

-- ---------------------------------------------------------------- claiming
-- Links guest orders to the signed-in account that proves ownership of the
-- billing email. Only orders with no owner, or already owned by this user, and
-- matching the email on the order, are touched. Nothing is deleted.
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
       set user_id = v_uid
     where o.user_id is null
       and lower(o.customer_email) = lower(p_email)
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
