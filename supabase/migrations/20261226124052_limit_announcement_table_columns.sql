-- Public clients need only the anonymous announcement content and their own
-- read-state fields; never expose creator IDs or idempotency metadata.
revoke all on table public.store_announcements from anon, authenticated;
grant select (id, title, message, category, created_at)
  on public.store_announcements to authenticated;
revoke all on table public.store_announcement_reads from anon, authenticated;
grant select (announcement_id, user_id, read_at)
  on public.store_announcement_reads to authenticated;
