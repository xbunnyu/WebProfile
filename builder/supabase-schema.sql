-- =====================================================================
-- BadgeCard Platform — Supabase PostgreSQL Schema (Ready to deploy)
-- Supports:
--   1. Google Login (via Supabase Auth -> auth.users)
--   2. Multi-tenant public profile pages (/:username)
--   3. Traffic & Link Click Analytics
-- =====================================================================

-- 1. Profiles table (1 user = 1 unique username & card config)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_\-\.]{3,30}$'),
  display_name text not null default 'YOUR NAME',
  avatar_url text,
  card_config jsonb not null default '{}'::jsonb,
  is_pro boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Analytics Events table (Page views & Social link clicks)
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null check (event_type in ('page_view', 'link_click')),
  target_platform text, -- e.g. 'ig', 'tiktok', 'fb', 'line'
  referrer text,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_profile_time
  on public.analytics_events (profile_id, created_at desc);

-- 3. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.analytics_events enable row level security;

-- Anyone can view published profiles
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (is_published = true);

-- Logged-in users can create/update their own profile
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Anyone can record a page view or link click
create policy "Anyone can insert analytics events"
  on public.analytics_events for insert
  with check (true);

-- Only the profile owner can view their own traffic stats
create policy "Owners can view own analytics"
  on public.analytics_events for select
  using (auth.uid() = profile_id);
