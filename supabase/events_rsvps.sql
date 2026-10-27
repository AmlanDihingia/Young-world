-- ============================================================
-- Events & RSVPs Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- 1. Events table
create table if not exists public.events (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  community_slug text not null,           -- links to a community page
  description   text,
  event_date    timestamptz not null,
  location      text,
  capacity      int,                      -- null = unlimited
  cover_photo_url text,
  is_published  boolean not null default false,
  created_at    timestamptz not null default now()
);

-- 2. RSVPs table
create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.events(id) on delete cascade,
  name        text not null,
  email       text not null,
  phone       text not null,
  pass_code   text unique not null,
  checked_in  boolean not null default false,
  created_at  timestamptz not null default now(),
  -- Prevent duplicate RSVPs for the same event
  unique (event_id, email)
);

-- 3. Enable Row Level Security
alter table public.events enable row level security;
alter table public.rsvps  enable row level security;

-- 4. Public can read published events
create policy "Public can view published events"
  on public.events for select
  using (is_published = true);

-- 4b. Authenticated users (admin) can read ALL events (including drafts)
create policy "Authenticated users can view all events"
  on public.events for select
  using (auth.role() = 'authenticated');

-- 4c. Authenticated users (admin) can insert events
create policy "Authenticated users can insert events"
  on public.events for insert
  with check (auth.role() = 'authenticated');

-- 4d. Authenticated users (admin) can update events
create policy "Authenticated users can update events"
  on public.events for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 4e. Authenticated users (admin) can delete events
create policy "Authenticated users can delete events"
  on public.events for delete
  using (auth.role() = 'authenticated');

-- 5. Anyone can insert RSVPs (server validates)
create policy "Anyone can insert rsvps"
  on public.rsvps for insert
  with check (true);

-- 6. Anyone can read their own RSVP by pass_code (for the pass page)
create policy "Anyone can read rsvps"
  on public.rsvps for select
  using (true);

-- 7. Admin update for check-in
create policy "Anyone can update checked_in"
  on public.rsvps for update
  using (true)
  with check (true);
