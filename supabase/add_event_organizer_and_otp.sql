-- ============================================================
-- Event Organizer & OTP Verification Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- 1. Add organizer columns to public.events if they don't exist
ALTER TABLE public.events 
  ADD COLUMN IF NOT EXISTS organizer_name text,
  ADD COLUMN IF NOT EXISTS organizer_email text,
  ADD COLUMN IF NOT EXISTS is_verified boolean DEFAULT false;

-- 2. Create OTP table for frontend event submissions
CREATE TABLE IF NOT EXISTS public.event_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  otp text NOT NULL,
  expires_at timestamptz NOT NULL,
  used boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Index for speedy lookups
CREATE INDEX IF NOT EXISTS idx_event_otps_email_used ON public.event_otps(email, used);

-- 3. Enable RLS
ALTER TABLE public.event_otps ENABLE ROW LEVEL SECURITY;

-- 4. RLS policies for event_otps
-- Server action runs with anon/service client; allow insertion and select/update
DROP POLICY IF EXISTS "Enable insert for everyone" ON public.event_otps;
CREATE POLICY "Enable insert for everyone" ON public.event_otps
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Enable select for everyone" ON public.event_otps;
CREATE POLICY "Enable select for everyone" ON public.event_otps
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Enable update for everyone" ON public.event_otps;
CREATE POLICY "Enable update for everyone" ON public.event_otps
  FOR UPDATE USING (true) WITH CHECK (true);

-- 5. RLS policy for public.events: allow public to insert unpublished (draft) events
DROP POLICY IF EXISTS "Public can submit pending events" ON public.events;
CREATE POLICY "Public can submit pending events" ON public.events
  FOR INSERT WITH CHECK (is_published = false);

