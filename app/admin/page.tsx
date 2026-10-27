import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import AdminDashboardClient from './AdminDashboardClient';

const ADMIN_EMAIL = 'admin@youngworld.life';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  if (user.email !== ADMIN_EMAIL) {
    return redirect('/dashboard');
  }

  // 1. Fetch profiles
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  // 2. Fetch community join requests (graceful fallback)
  let joinRequests: any[] = [];
  try {
    const { data: requests, error } = await supabase
      .from('community_join_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && requests) {
      joinRequests = requests;
    }
  } catch (err) {
    console.warn('Could not load community_join_requests:', err);
  }

  // 3. Fetch events with RSVPs
  let events: any[] = [];
  try {
    const { data: eventData, error } = await supabase
      .from('events')
      .select('*, rsvps(id, name, email, phone, pass_code, checked_in, created_at)')
      .order('event_date', { ascending: false });
    if (!error && eventData) {
      events = eventData;
    }
  } catch (err) {
    console.warn('Could not load events:', err);
  }

  return (
    <AdminDashboardClient
      userEmail={user.email}
      profiles={profiles || []}
      joinRequests={joinRequests}
      events={events}
    />
  );
}
