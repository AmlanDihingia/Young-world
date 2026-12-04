-- Add optional role and party_size fields to rsvps for community event RSVPs (e.g. Gulu Unleashed)
ALTER TABLE public.rsvps
  ADD COLUMN IF NOT EXISTS role text,
  ADD COLUMN IF NOT EXISTS party_size int NOT NULL DEFAULT 1;

-- Seed the Unleashed 4th Annual Gulu Skate Contest event if not already created
INSERT INTO public.events (
  slug,
  title,
  community_slug,
  description,
  event_date,
  location,
  capacity,
  cover_photo_url,
  is_published
)
VALUES (
  'unleashed-4th-annual-gulu-skate-contest',
  'Unleashed — 4th Annual Gulu Skate Contest',
  'guluskateboardcommunity',
  'The biggest day of the year — around 80–100 skaters from Gulu, Kampala and across Northern Uganda go all out for the crown. Street and best-trick competitions, mentorship, and pure community celebration.',
  '2026-12-19T12:00:00+03:00',
  'Gulu Skateboard Community Skatepark, Koro Rom, Gulu — Northern Uganda',
  NULL,
  '/communities/gulu/poster.jpg',
  true
)
ON CONFLICT (slug) DO NOTHING;
