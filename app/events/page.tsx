import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { Metadata } from 'next';
import { Calendar, Plus, Sparkles, ArrowRight } from 'lucide-react';
import UpcomingEventsGrid, { UpcomingEventItem } from '@/components/upcoming-events-grid';
import { normalizeSlug } from '@/utils/slug';

export const metadata: Metadata = {
  title: 'Upcoming Events — Young World Movement',
  description: 'Discover gatherings, sessions, and meetups hosted by communities all over the world.',
};

// Known communities fallback
const defaultMockCommunities = [
  { slug: "five6seven8", name: "Five6seven8", country: "South Africa", city: "Johannesburg" },
  { slug: "girlskatenairobi", name: "Girlskate Nairobi", country: "Kenya", city: "Nairobi" },
  { slug: "hycorerunclub", name: "Hycore Run Club", country: "India", city: "Guwahati" },
  { slug: "gomabreaking", name: "Goma Breaking", country: "DRC", city: "Goma" },
  { slug: "rollerdolls", name: "Roller Dolls", country: "Mexico", city: "Monterrey" },
  { slug: "womencyclingnepal", name: "Women Cycling Nepal", country: "Nepal", city: "Kathmandu" },
  { slug: "ghanabmx", name: "Ghana BMX", country: "Ghana", city: "Accra" },
  { slug: "caribbeanbasketball", name: "Caribbean Basketball", country: "Jamaica", city: "Kingston" },
  { slug: "kigaliskates", name: "Kigali Skates", country: "Rwanda", city: "Kigali" },
  { slug: "guetapenscrew", name: "Guetapens Crew", country: "France", city: "Paris" },
];

export const revalidate = 60;

export default async function UpcomingEventsPage() {
  const supabase = await createClient();

  // 1. Fetch published events & profiles in parallel
  const [eventsRes, profilesRes] = await Promise.all([
    supabase
      .from('events')
      .select('*, rsvps(id)')
      .eq('is_published', true)
      .order('event_date', { ascending: true }),
    supabase
      .from('profiles')
      .select('id, full_name, community_type, city, country')
      .not('community_type', 'is', null)
      .neq('community_type', ''),
  ]);

  const rawEvents = eventsRes.data || [];
  const profiles = profilesRes.data || [];

  // Map community lookup map: slug -> { name, country, city }
  const communityMap = new Map<string, { name: string; country?: string; city?: string }>();

  // Add mock communities first
  for (const m of defaultMockCommunities) {
    communityMap.set(m.slug, { name: m.name, country: m.country, city: m.city });
  }

  // Add DB profiles (taking precedence)
  for (const p of profiles) {
    const name = p.community_type?.trim() || p.full_name?.trim() || 'Community';
    const slug = normalizeSlug(name);
    communityMap.set(slug, {
      name,
      country: p.country || undefined,
      city: p.city || undefined,
    });
  }

  // Build list of events with enriched community information
  const eventsList: UpcomingEventItem[] = rawEvents.map((e) => {
    const matchedComm = communityMap.get(e.community_slug) || {
      name: e.community_slug
        ? e.community_slug
            .split('-')
            .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ')
        : 'Young World Community',
      country: undefined as string | undefined,
      city: undefined as string | undefined,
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
      coverPhotoUrl: e.cover_photo_url,
      rsvpCount: e.rsvps?.length ?? 0,
    };
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5]/50 pt-28 pb-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Hero Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-gray-200/80">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[#C49232] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> The Movement in Motion
            </span>
            <h1 className="text-4xl sm:text-5xl font-display font-black uppercase tracking-tight text-gray-900 leading-none">
              Upcoming Events
            </h1>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              From dance studio workshops to sunset skate sessions and morning run clubs — explore real gatherings happening across the global Young World network.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <Link
              href="/events/create"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#C49232] hover:bg-[#b0832d] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" /> Host an Event
            </Link>
          </div>
        </div>

        {/* Events Grid with Search & Filters */}
        <UpcomingEventsGrid initialEvents={eventsList} />
      </div>
    </div>
  );
}
