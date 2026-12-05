import { normalizeSlug } from '@/utils/slug';
import { resolveImageUrl } from '@/utils/images';
import type { UpcomingEventItem } from '@/components/upcoming-events-grid';

const DEFAULT_COMMUNITIES = [
  { slug: 'five6seven8', name: 'Five6seven8', country: 'South Africa', city: 'Johannesburg' },
  { slug: 'girlskatenairobi', name: 'Girlskate Nairobi', country: 'Kenya', city: 'Nairobi' },
  { slug: 'hycorerunclub', name: 'Hycore Run Club', country: 'India', city: 'Guwahati' },
  { slug: 'gomabreaking', name: 'Goma Breaking', country: 'DRC', city: 'Goma' },
  { slug: 'rollerdolls', name: 'Roller Dolls', country: 'Mexico', city: 'Monterrey' },
  { slug: 'womencyclingnepal', name: 'Women Cycling Nepal', country: 'Nepal', city: 'Kathmandu' },
  { slug: 'ghanabmx', name: 'Ghana BMX', country: 'Ghana', city: 'Accra' },
  { slug: 'caribbeanbasketball', name: 'Caribbean Basketball', country: 'Jamaica', city: 'Kingston' },
  { slug: 'kigaliskates', name: 'Kigali Skates', country: 'Rwanda', city: 'Kigali' },
  { slug: 'guetapenscrew', name: 'Guetapens Crew', country: 'France', city: 'Paris' },
];

type RawEventRow = {
  id: string;
  slug: string;
  title: string;
  community_slug: string;
  description?: string | null;
  event_date: string;
  location?: string | null;
  capacity?: number | null;
  cover_photo_url?: string | null;
  rsvps?: { id: string }[] | null;
};

type ProfileLookupRow = {
  full_name?: string | null;
  community_type?: string | null;
  city?: string | null;
  country?: string | null;
};

/** Enrich raw Supabase event rows with community metadata from profiles & fallbacks. */
export function mapEventsWithCommunities(
  rawEvents: RawEventRow[],
  profiles: ProfileLookupRow[]
): UpcomingEventItem[] {
  const communityMap = new Map<string, { name: string; country?: string; city?: string }>();

  for (const m of DEFAULT_COMMUNITIES) {
    communityMap.set(m.slug, { name: m.name, country: m.country, city: m.city });
  }

  for (const p of profiles) {
    const name = p.community_type?.trim() || p.full_name?.trim() || 'Community';
    const slug = normalizeSlug(name);
    communityMap.set(slug, {
      name,
      country: p.country || undefined,
      city: p.city || undefined,
    });
  }

  return rawEvents.map((e) => {
    const matchedComm = communityMap.get(e.community_slug) || {
      name: e.community_slug
        ? e.community_slug
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ')
        : 'Young World Community',
      country: undefined,
      city: undefined,
    };

    return {
      id: e.id,
      slug: e.slug,
      title: e.title,
      communitySlug: e.community_slug,
      communityName: matchedComm.name,
      communityCountry: matchedComm.country,
      communityCity: matchedComm.city,
      description: e.description,
      eventDate: e.event_date,
      location: e.location,
      capacity: e.capacity,
      coverPhotoUrl: resolveImageUrl(e.cover_photo_url, 1200),
      rsvpCount: e.rsvps?.length ?? 0,
    };
  });
}
