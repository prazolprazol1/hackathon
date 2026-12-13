-- CHAKACHAK initial schema: tables, RLS, triggers, notifications, storage.
-- Run once in Supabase → SQL Editor (or via `supabase db push`).

create extension if not exists pgcrypto;

-- ───────────────────────── Tables ─────────────────────────

create table public.localities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 100),
  ward_number int check (ward_number > 0),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  role text not null default 'citizen' check (role in ('citizen', 'admin')),
  locality_id uuid references public.localities (id) on delete set null,
  created_at timestamptz not null default now()
);

create sequence public.report_ref_seq;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique
    default ('CHK-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.report_ref_seq')::text, 5, '0')),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  category text not null check (category in
    ('overflowing_dustbin', 'illegal_dumping', 'uncollected_waste', 'public_area_pollution', 'other')),
  description text not null check (char_length(description) between 10 and 2000),
  locality_id uuid not null references public.localities (id),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  image_path text,
  status text not null default 'submitted' check (status in
    ('submitted', 'under_review', 'in_progress', 'resolved', 'rejected')),
  admin_note text check (char_length(admin_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.bins (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  locality_id uuid not null references public.localities (id),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  operational_status text not null default 'operational' check (operational_status in
    ('operational', 'full', 'damaged', 'out_of_service')),
  is_sample boolean not null default true, -- demo data must be labelled as sample, not verified infrastructure
  created_at timestamptz not null default now()
);

create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  locality_id uuid not null references public.localities (id),
  collection_date date not null,
  collection_time time not null,
  waste_type text not null check (waste_type in ('general', 'organic', 'recyclable', 'hazardous', 'mixed')),
  instructions text check (char_length(instructions) <= 1000),
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 150),
  message text not null check (char_length(message) between 3 and 2000),
  locality_id uuid references public.localities (id) on delete cascade, -- null = all localities
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null default 'general' check (type in ('report', 'schedule', 'announcement', 'general')),
  title text not null,
  message text not null,
  report_id uuid references public.reports (id) on delete cascade,
  schedule_id uuid references public.schedules (id) on delete cascade,
  announcement_id uuid references public.announcements (id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index on public.profiles (locality_id);
create index on public.reports (user_id);
create index on public.reports (locality_id);
create index on public.reports (status);
create index on public.reports (created_at desc);
create index on public.bins (locality_id);
create index on public.schedules (locality_id, collection_date);
create index on public.announcements (locality_id);
create index on public.notifications (user_id, is_read, created_at desc);

-- ───────────────────────── Helper functions ─────────────────────────
-- SECURITY DEFINER so they read profiles without triggering RLS (avoids recursive policies).

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.my_locality()
returns uuid language sql stable security definer set search_path = public as $$
  select locality_id from public.profiles where id = auth.uid();
$$;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger reports_updated_at before update on public.reports
  for each row execute function public.set_updated_at();
create trigger schedules_updated_at before update on public.schedules
  for each row execute function public.set_updated_at();

-- New auth user → citizen profile. Role is ALWAYS 'citizen'; metadata cannot choose it.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare loc uuid;
begin
  select id into loc from public.localities where id::text = new.raw_user_meta_data ->> 'locality_id';
  insert into public.profiles (id, full_name, role, locality_id)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 100), 'citizen', loc);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Notification triggers ─────────────────────────

create or replace function public.notify_report_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status or new.admin_note is distinct from old.admin_note then
    insert into public.notifications (user_id, type, title, message, report_id)
    values (
      new.user_id, 'report',
      'Report ' || new.reference_number || ' updated',
      'Status: ' || initcap(replace(new.status, '_', ' ')) ||
        coalesce('. Note from administrator: ' || nullif(new.admin_note, ''), '.'),
      new.id
    );
  end if;
  return new;
end $$;

create trigger reports_notify after update on public.reports
  for each row execute function public.notify_report_change();

create or replace function public.notify_schedule_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  loc_name text;
  action text;
begin
  if tg_op = 'UPDATE' and new.status = 'cancelled' and old.status <> 'cancelled' then
    action := 'cancelled';
  elsif tg_op = 'UPDATE' then
    action := 'updated';
  else
    action := 'published';
  end if;

  select name into loc_name from public.localities where id = new.locality_id;

  insert into public.notifications (user_id, type, title, message, schedule_id)
  select p.id, 'schedule',
    'Collection schedule ' || action,
    initcap(new.waste_type) || ' waste collection in ' || loc_name || ' on ' ||
      to_char(new.collection_date, 'DD Mon YYYY') || ' at ' || to_char(new.collection_time, 'HH12:MI AM') ||
      case when action = 'cancelled' then ' has been cancelled.' else '.' end,
    new.id
  from public.profiles p
  where p.locality_id = new.locality_id and p.role = 'citizen';
  return new;
end $$;

create trigger schedules_notify after insert or update on public.schedules
  for each row execute function public.notify_schedule_change();

create or replace function public.notify_announcement()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, type, title, message, announcement_id)
  select p.id, 'announcement', new.title, new.message, new.id
  from public.profiles p
  where p.role = 'citizen' and (new.locality_id is null or p.locality_id = new.locality_id);
  return new;
end $$;

create trigger announcements_notify after insert on public.announcements
  for each row execute function public.notify_announcement();

-- ───────────────────────── Row Level Security ─────────────────────────

alter table public.localities enable row level security;
alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.bins enable row level security;
alter table public.schedules enable row level security;
alter table public.announcements enable row level security;
alter table public.notifications enable row level security;

-- localities: readable by everyone (needed on the registration form); admins manage.
create policy "localities readable" on public.localities for select using (true);
create policy "admins manage localities" on public.localities for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- profiles: own row (admins see all). Users may edit only name + locality (column grants below).
create policy "read own profile" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, locality_id) on public.profiles to authenticated;

-- reports: citizens insert + read own; only admins update/delete.
create policy "read own reports" on public.reports for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "citizens submit reports" on public.reports for insert to authenticated
  with check (user_id = auth.uid() and status = 'submitted' and admin_note is null);
create policy "admins update reports" on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admins delete reports" on public.reports for delete to authenticated
  using (public.is_admin());

revoke all on public.reports from anon;
grant usage on sequence public.report_ref_seq to authenticated;

-- bins: any signed-in user reads; admins manage.
create policy "bins readable" on public.bins for select to authenticated using (true);
create policy "admins manage bins" on public.bins for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- schedules: citizens read their locality; admins manage.
create policy "read locality schedules" on public.schedules for select to authenticated
  using (locality_id = public.my_locality() or public.is_admin());
create policy "admins manage schedules" on public.schedules for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- announcements: citizens read all-locality or own-locality; admins manage.
create policy "read relevant announcements" on public.announcements for select to authenticated
  using (locality_id is null or locality_id = public.my_locality() or public.is_admin());
create policy "admins create announcements" on public.announcements for insert to authenticated
  with check (public.is_admin());
create policy "admins delete announcements" on public.announcements for delete to authenticated
  using (public.is_admin());

-- notifications: own only; created by triggers; users can mark read or delete.
create policy "read own notifications" on public.notifications for select to authenticated
  using (user_id = auth.uid());
create policy "update own notifications" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own notifications" on public.notifications for delete to authenticated
  using (user_id = auth.uid());

revoke insert, update on public.notifications from anon, authenticated;
grant update (is_read) on public.notifications to authenticated;

-- ───────────────────────── Realtime ─────────────────────────

alter publication supabase_realtime add table public.reports, public.notifications;

-- ───────────────────────── Storage (report photos) ─────────────────────────
-- Private bucket. Files live at <user_id>/<filename>. Owner and admins can read.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "upload own report photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'report-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "read own or admin report photos" on storage.objects for select to authenticated
  using (bucket_id = 'report-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- ───────────────────────── Seed data ─────────────────────────
-- Locality names only (ward numbers left blank for admins to fill in). No dustbin coordinates are seeded.

insert into public.localities (name) values
  ('Baneshwor'), ('Koteshwor'), ('Thamel'), ('Kalanki'), ('Chabahil'),
  ('Patan'), ('Jawalakhel'), ('Bhaktapur'), ('Kirtipur'), ('Budhanilkantha')
on conflict (name) do nothing;
