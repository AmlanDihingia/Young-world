import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Shield, ChevronLeft, QrCode } from 'lucide-react';
import CheckInScanner from './CheckInScanner';

const ADMIN_EMAIL = 'admin@youngworld.life';

export default async function CheckInPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return redirect('/login');
  if (user.email !== ADMIN_EMAIL) return redirect('/dashboard');

  // Fetch today's published events for the dropdown
  const { data: events } = await supabase
    .from('events')
    .select('id, title, event_date, slug')
    .eq('is_published', true)
    .order('event_date', { ascending: false })
    .limit(20);

  return (
    <div className="min-h-screen bg-[#1E1B18] text-white font-sans pb-20">
      {/* Top bar */}
      <nav className="bg-[#2C1A14] border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/admin/events" className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors text-sm">
                <ChevronLeft className="w-4 h-4" />
                Events
              </Link>
              <div className="h-4 w-[1px] bg-white/20" />
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <QrCode className="w-4 h-4 text-[#C49232]" />
                Door Check-In
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-white/60">{user.email}</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tight">Check-In Scanner</h1>
          <p className="text-gray-400 mt-2 text-sm">Scan attendee QR codes to check them in at the door.</p>
        </div>

        <CheckInScanner events={events || []} />
      </main>
    </div>
  );
}
