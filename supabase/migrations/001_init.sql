-- GALIB STUDIO — initial schema
-- Users are managed by Supabase Auth (auth.users). `profiles` mirrors the
-- public fields the app needs. Run in the Supabase SQL editor or via
-- `supabase db push`.
-- Storage buckets: `originals` (private) and `generated` (private).
-- Generated images are served via signed URLs, never public links.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text,
  created_at timestamptz not null default now()
);

create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  original_image_url text,
  generated_image_url text,
  display_name text not null,
  drone_color text not null,
  background text not null,
  formation text not null,
  style text not null,
  generation_status text not null default 'queued'
    check (generation_status in ('queued', 'processing', 'completed', 'failed')),
  error_message text,
  provider text,
  created_at timestamptz not null default now()
);

create index if not exists generations_user_created_idx
  on public.generations (user_id, created_at desc);
create index if not exists generations_status_idx
  on public.generations (generation_status);

alter table public.profiles enable row level security;
alter table public.generations enable row level security;

-- Profiles: a user reads/updates only their own row.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Generations: a user sees only their own rows.
-- Guest rows (user_id IS NULL) are NOT readable through RLS at all; guests
-- re-fetch their own result by id through the API route, which verifies the
-- id and only returns the image URL for that single generation.
drop policy if exists "generations_select_own" on public.generations;
create policy "generations_select_own" on public.generations
  for select using (auth.uid() = user_id);
drop policy if exists "generations_insert_own" on public.generations;
create policy "generations_insert_own" on public.generations
  for insert with check (auth.uid() = user_id or user_id is null);
drop policy if exists "generations_delete_own" on public.generations;
create policy "generations_delete_own" on public.generations
  for delete using (auth.uid() = user_id);

-- Storage buckets (create in Dashboard > Storage if not via SQL):
--   insert into storage.buckets (id, name, public) values
--     ('originals', 'originals', false),
--     ('generated', 'generated', false)
--   on conflict do nothing;
-- Storage RLS (run after buckets exist):
--   Users may read objects in `generated` only when the matching
--   generations row belongs to them; service-role writes bypass RLS.
--   Keep buckets private and serve generated images with signed URLs
--   (see src/app/api/generate/route.ts).
