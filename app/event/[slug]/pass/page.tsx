import { notFound } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import PassCard from './PassCard';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ code?: string }>;
};

export default async function PassPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { code } = await searchParams;

  if (!code) {
    return (
      <main className="min-h-screen bg-[#0F0D0B] flex items-center justify-center p-6 pt-24">
        <div className="text-center text-white">
          <p className="text-6xl mb-4">🎟️</p>
          <h1 className="text-2xl font-bold mb-2">No pass code provided</h1>
          <p className="text-gray-400 text-sm">Please use the link from your confirmation email.</p>
        </div>
      </main>
    );
  }

  const supabase = await createClient();

  const { data: rsvp } = await supabase
    .from('rsvps')
    .select('*, events(*)')
    .eq('pass_code', code)
    .single();

  if (!rsvp || !rsvp.events) {
    return (
      <main className="min-h-screen bg-[#0F0D0B] flex items-center justify-center p-6 pt-24">
        <div className="text-center text-white">
          <p className="text-6xl mb-4">❌</p>
          <h1 className="text-2xl font-bold mb-2">Pass not found</h1>
          <p className="text-gray-400 text-sm">This pass code doesn't exist or has been revoked.</p>
        </div>
      </main>
    );
  }

  const event = rsvp.events as any;
  if (event.slug !== slug) notFound();

  return (
    <main className="min-h-screen bg-[#0F0D0B] flex flex-col items-center justify-center px-4 py-8 pt-28">
      <PassCard
        passCode={rsvp.pass_code}
        name={rsvp.name}
        email={rsvp.email}
        eventTitle={event.title}
        eventDate={event.event_date}
        eventLocation={event.location}
        eventSlug={event.slug}
        checkedIn={rsvp.checked_in}
      />
    </main>
  );
}
