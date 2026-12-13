-- Aggregate, non-personal platform figures for the public landing page.
-- SECURITY DEFINER so anonymous visitors get totals only (never rows) while RLS stays on.
create or replace function public.public_stats()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'reports_total', (select count(*) from public.reports),
    'reports_resolved', (select count(*) from public.reports where status = 'resolved'),
    'bins', (select count(*) from public.bins),
    'localities', (select count(*) from public.localities)
  );
$$;

revoke all on function public.public_stats() from public;
grant execute on function public.public_stats() to anon, authenticated;
