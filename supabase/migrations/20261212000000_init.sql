-- ISLA Pictures: initial schema, Row Level Security and photo storage.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run.
-- Safe defaults: anyone can READ published content; only users listed in
-- public.admins (the owner) can WRITE anything.

-- ---------------------------------------------------------------- helpers
create type public.album_category as enum ('Weddings', 'Prenup', 'Couples', 'Events');

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------- admins
-- The owner's auth user id goes here (see README → "Create the owner login").
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- ---------------------------------------------------------------- albums & photos
create table public.albums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),      -- "Camille & Mateo"
  category public.album_category not null default 'Weddings',
  location text not null default '',                                     -- "The Ruins, Talisay"
  event_date date,
  coverage text not null default '',                                     -- "10 hours"
  guests text not null default '',                                       -- "80 guests"
  story text not null default '',                                        -- intro paragraph
  pull_quote text not null default '',
  cover_photo_id uuid,
  published boolean not null default false,
  featured boolean not null default false,                               -- show on home page
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- album_id is null for site photos that are not part of a story (e.g. the portrait).
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.albums (id) on delete cascade,
  storage_path text not null unique,
  width int not null check (width > 0),
  height int not null check (height > 0),
  bytes int not null default 0,
  blur_data_url text check (blur_data_url is null or char_length(blur_data_url) < 4000),
  alt text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index photos_album_order on public.photos (album_id, sort_order);

alter table public.albums
  add constraint albums_cover_fk foreign key (cover_photo_id)
  references public.photos (id) on delete set null;

create index albums_listing on public.albums (published, sort_order, event_date desc);

-- ---------------------------------------------------------------- page content
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,                     -- "Heritage"
  for_label text not null default '',     -- "Full wedding day"
  price int not null default 0,           -- pesos, "starts at"
  features text[] not null default '{}',
  cta_label text not null default '',     -- "Book Heritage"
  featured boolean not null default false,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.addons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  sort_order int not null default 0
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null default '',
  sort_order int not null default 0
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  names text not null default '',         -- "Camille & Mateo"
  context text not null default '',       -- "Wedding · Talisay"
  published boolean not null default true,
  sort_order int not null default 0
);

-- One row (id = 1) holding the editable text of the site.
-- Text fields may use *asterisks* for the italic serif emphasis.
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  hero_eyebrow text not null default '',
  hero_title text not null default '',
  hero_slides jsonb not null default '[]',      -- [{ "photo_id": uuid, "caption": text }]
  intro_eyebrow text not null default '',
  intro_statement text not null default '',
  stats jsonb not null default '[]',            -- [{ "value": "7", "label": "Years in Negros" }]
  steps jsonb not null default '[]',            -- [{ "title": "", "text": "" }]
  about_teaser_title text not null default '',
  about_teaser_text text not null default '',
  about_title text not null default '',
  about_lead text not null default '',
  about_body text not null default '',
  about_values jsonb not null default '[]',     -- [{ "title": "", "text": "" }]
  portrait_photo_id uuid references public.photos (id) on delete set null,
  packages_intro text not null default '',
  facebook_url text not null default '',
  messenger_username text not null default '',
  instagram_handle text not null default '',
  booking_line text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1);

-- ---------------------------------------------------------------- triggers
create trigger albums_touch before update on public.albums
  for each row execute function public.touch_updated_at();
create trigger packages_touch before update on public.packages
  for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- Row Level Security
alter table public.admins        enable row level security;
alter table public.albums        enable row level security;
alter table public.photos        enable row level security;
alter table public.packages      enable row level security;
alter table public.addons        enable row level security;
alter table public.faqs          enable row level security;
alter table public.testimonials  enable row level security;
alter table public.site_settings enable row level security;

-- admins: a signed-in user may only see their own row; nobody can change it via the API.
create policy "admins: read own row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- albums: public sees published ones, the owner sees and edits everything.
create policy "albums: read published" on public.albums
  for select using (published or (select public.is_admin()));
create policy "albums: owner writes" on public.albums
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- photos: public sees site photos and photos of published albums.
create policy "photos: read visible" on public.photos
  for select using (
    album_id is null
    or exists (select 1 from public.albums a where a.id = album_id and a.published)
    or (select public.is_admin())
  );
create policy "photos: owner writes" on public.photos
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- page content: everyone reads, owner writes.
create policy "packages: read" on public.packages for select using (true);
create policy "packages: owner writes" on public.packages for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "addons: read" on public.addons for select using (true);
create policy "addons: owner writes" on public.addons for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "faqs: read" on public.faqs for select using (true);
create policy "faqs: owner writes" on public.faqs for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "testimonials: read published" on public.testimonials
  for select using (published or (select public.is_admin()));
create policy "testimonials: owner writes" on public.testimonials for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "settings: read" on public.site_settings for select using (true);
create policy "settings: owner updates" on public.site_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Explicit grants (RLS above still decides which rows).
grant usage on schema public to anon, authenticated;
grant select on public.albums, public.photos, public.packages, public.addons,
  public.faqs, public.testimonials, public.site_settings to anon, authenticated;
grant insert, update, delete on public.albums, public.photos, public.packages,
  public.addons, public.faqs, public.testimonials to authenticated;
grant update on public.site_settings to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- storage
-- Public bucket: photos load straight from Supabase's CDN. 5 MB cap per file
-- (uploads are compressed to ~400 KB in the browser first).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/webp', 'image/jpeg', 'image/png', 'image/avif'])
on conflict (id) do nothing;

create policy "photos bucket: owner uploads" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (select public.is_admin()));
create policy "photos bucket: owner updates" on storage.objects
  for update to authenticated
  using (bucket_id = 'photos' and (select public.is_admin()));
create policy "photos bucket: owner deletes" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and (select public.is_admin()));
create policy "photos bucket: owner lists" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos' and (select public.is_admin()));

-- Storage bar: total bytes used by all files in Storage (owner only).
create or replace function public.storage_used_bytes()
returns bigint language sql stable security definer set search_path = '' as $$
  select case when public.is_admin()
    then (select coalesce(sum((metadata ->> 'size')::bigint), 0) from storage.objects)
    else null end;
$$;
revoke execute on function public.storage_used_bytes() from public, anon;
grant execute on function public.storage_used_bytes() to authenticated;

-- Keep-alive ping target (used by the daily cron in Phase 5 so the free project never pauses).
create or replace function public.ping()
returns text language sql stable set search_path = '' as $$ select 'ok'::text $$;
grant execute on function public.ping() to anon, authenticated;
