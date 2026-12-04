import { createClient } from '@/utils/supabase/server';
import CreateEventClient from './CreateEventClient';
import { normalizeSlug } from '@/utils/slug';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Host an Event — Young World',
  description: 'Create and submit a community event for review on Young World.',
};

// Known communities to supplement DB communities
const defaultMockCommunities = [
  { slug: "five6seven8", name: "Five6seven8", country: "South Africa", city: "Johannesburg", category: "Dance" },
  { slug: "girlskatenairobi", name: "Girlskate Nairobi", country: "Kenya", city: "Nairobi", category: "Skate" },
  { slug: "hycorerunclub", name: "Hycore Run Club", country: "India", city: "Guwahati", category: "Running" },
  { slug: "gomabreaking", name: "Goma Breaking", country: "DRC", city: "Goma", category: "Dance" },
  { slug: "rollerdolls", name: "Roller Dolls", country: "Mexico", city: "Monterrey", category: "Roller" },
  { slug: "womencyclingnepal", name: "Women Cycling Nepal", country: "Nepal", city: "Kathmandu", category: "Cycling" },
  { slug: "ghanabmx", name: "Ghana BMX", country: "Ghana", city: "Accra", category: "BMX" },
  { slug: "caribbeanbasketball", name: "Caribbean Basketball", country: "Jamaica", city: "Kingston", category: "Basketball" },
  { slug: "kigaliskates", name: "Kigali Skates", country: "Rwanda", city: "Kigali", category: "Skate" },
  { slug: "guetapenscrew", name: "Guetapens Crew", country: "France", city: "Paris", category: "Dance" },
];

export const revalidate = 60;

export default async function CreateEventPage({
  searchParams,
}: {
  searchParams: Promise<{ community?: string }>;
}) {
  const { community } = await searchParams;
  const preselectedSlug = community ? normalizeSlug(community) : '';

  const supabase = await createClient();

  // Fetch communities from database profiles
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, community_type, city, country')
    .not('community_type', 'is', null)
    .neq('community_type', '')
    .or('is_hidden.is.null,is_hidden.eq.false')
    .order('created_at', { ascending: false });

  // Map database profiles to community options
  const dbCommunities = (profiles || []).map((p) => {
    const name = p.community_type?.trim() || p.full_name?.trim() || 'Community';
    return {
      name,
      slug: normalizeSlug(name),
      city: p.city || undefined,
      country: p.country || undefined,
      category: p.community_type || undefined,
    };
  });

  // Combine and deduplicate by slug
  const slugSet = new Set<string>();
  const allCommunities: typeof defaultMockCommunities = [];

  for (const c of dbCommunities) {
    if (!slugSet.has(c.slug)) {
      slugSet.add(c.slug);
      allCommunities.push(c);
    }
  }

  for (const c of defaultMockCommunities) {
    if (!slugSet.has(c.slug)) {
      slugSet.add(c.slug);
      allCommunities.push(c);
    }
  }

  return (
    <div className="bg-[#FAF8F5]/60 min-h-screen">
      <CreateEventClient
        initialCommunities={allCommunities}
        preselectedSlug={preselectedSlug}
      />
    </div>
  );
}
