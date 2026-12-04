import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Shield, Plus, Calendar, MapPin, Users, Eye, EyeOff, Trash2, ChevronLeft, ExternalLink } from 'lucide-react';
import CreateEventForm from './CreateEventForm';
import EventActionsBar from './EventActionsBar';

const ADMIN_EMAIL = 'admin@youngworld.life';

export default async function AdminEventsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return redirect('/login');
  if (user.email !== ADMIN_EMAIL) return redirect('/dashboard');

  // Fetch all events with RSVP counts
  const { data: events } = await supabase
    .from('events')
    .select('*, rsvps(id)')
    .order('event_date', { ascending: true });

  const now = new Date();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-20">
      {/* Top bar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/admin" className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 transition-colors text-sm">
                <ChevronLeft className="w-4 h-4" />
                Admin
              </Link>
              <div className="h-4 w-[1px] bg-slate-300" />
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <Shield className="w-4 h-4 text-[#C49232]" />
                Event Management
              </div>
            </div>
            <Link
              href="/admin/check-in"
              className="flex items-center gap-2 bg-emerald-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
            >
              <Users className="w-4 h-4" />
              Check-In Scanner
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Events</h1>
          <p className="text-sm text-slate-500 mt-1">Create and manage events for your communities.</p>
        </div>

        {/* Create Event Form */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#C49232]" />
            <span className="text-sm font-semibold text-slate-700">Create New Event</span>
          </div>
          <div className="p-6">
            <CreateEventForm />
          </div>
        </div>

        {/* Events List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">All Events</span>
            <span className="text-xs text-slate-500">{events?.length || 0} total</span>
          </div>

          {!events || events.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No events yet. Create your first event above.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {events.map((event: any) => {
                const isPast = new Date(event.event_date) < now;
                const rsvpCount = event.rsvps?.length ?? 0;
                const spotsLeft = event.capacity ? event.capacity - rsvpCount : null;

                return (
                  <div key={event.id} className="p-5 flex flex-col sm:flex-row sm:items-start gap-4 hover:bg-slate-50/60 transition-colors">
                    {/* Status dot */}
                    <div className="flex-shrink-0 pt-1">
                      <div className={`w-2.5 h-2.5 rounded-full ${
                        isPast ? 'bg-slate-300' : event.is_published ? 'bg-emerald-500' : 'bg-amber-400'
                      }`} title={isPast ? 'Past' : event.is_published ? 'Live' : 'Draft'} />
                    </div>

                    {/* Event info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-slate-900 text-sm">{event.title}</h3>
                        {!event.is_published && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Pending Approval</span>
                        )}
                        {event.organizer_email && (
                          <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                            By {event.organizer_name || 'Organizer'} ({event.organizer_email})
                          </span>
                        )}
                        {isPast && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Past</span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mb-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(event.event_date).toLocaleString('en-US', {
                            weekday: 'short', month: 'short', day: 'numeric',
                            year: 'numeric', hour: '2-digit', minute: '2-digit',
                          })}
                        </span>
                        {event.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {event.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {rsvpCount} RSVP{rsvpCount !== 1 ? 's' : ''}
                          {event.capacity ? ` / ${event.capacity}` : ''}
                          {spotsLeft !== null && spotsLeft <= 5 && spotsLeft > 0 && (
                            <span className="text-amber-600 font-semibold">({spotsLeft} left)</span>
                          )}
                          {spotsLeft !== null && spotsLeft <= 0 && (
                            <span className="text-red-600 font-semibold">(Full)</span>
                          )}
                        </span>
                        <span className="text-slate-400">/{event.community_slug}</span>
                      </div>

                      {event.description && (
                        <p className="text-xs text-slate-500 line-clamp-2 max-w-lg">{event.description}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {event.is_published && (
                        <Link
                          href={`/event/${event.slug}/pass`}
                          target="_blank"
                          className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="View event page"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      )}
                      <EventActionsBar
                        eventId={event.id}
                        isPublished={event.is_published}
                        onTogglePublish={null}
                        onDelete={null}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
