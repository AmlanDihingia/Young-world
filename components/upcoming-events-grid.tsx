'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Users,
  Search,
  Sparkles,
  ArrowRight,
  Plus,
  Clock,
  Ticket,
} from 'lucide-react';
import RsvpModal from '@/components/rsvp-modal';
import flagsData from '@/utils/flags.json';

const countryFlags: Record<string, string> = {};
for (const [key, value] of Object.entries(flagsData)) {
  countryFlags[key.trim().toLowerCase()] = value as string;
}
countryFlags['bénin'] = '🇧🇯';
countryFlags['nuevo león méxico'] = '🇲🇽';

export interface UpcomingEventItem {
  id: string;
  slug: string;
  title: string;
  communitySlug: string;
  communityName: string;
  communityCountry?: string;
  communityCity?: string;
  description?: string | null;
  eventDate: string;
  location?: string | null;
  capacity?: number | null;
  coverPhotoUrl?: string | null;
  rsvpCount: number;
}

interface UpcomingEventsGridProps {
  initialEvents: UpcomingEventItem[];
}

export default function UpcomingEventsGrid({ initialEvents }: UpcomingEventsGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'this-month' | 'past'>('all');

  const now = new Date();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const filteredEvents = initialEvents.filter((event) => {
    const eventTime = new Date(event.eventDate);

    // Tab filter
    if (filterTab === 'this-month') {
      if (eventTime < now || eventTime > endOfMonth) return false;
    } else if (filterTab === 'past') {
      if (eventTime >= now) return false;
    } else if (filterTab === 'all') {
      // Show upcoming first by default
      if (eventTime < now) return false;
    }

    // Search query filter
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      event.title.toLowerCase().includes(q) ||
      event.communityName.toLowerCase().includes(q) ||
      (event.location && event.location.toLowerCase().includes(q)) ||
      (event.communityCity && event.communityCity.toLowerCase().includes(q)) ||
      (event.communityCountry && event.communityCountry.toLowerCase().includes(q))
    );
  });

  const getFlag = (country?: string) => {
    if (!country) return '🌐';
    return countryFlags[country.trim().toLowerCase()] || '📍';
  };

  return (
    <div className="space-y-8">
      {/* Controls Bar: Search & Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3 sm:p-4 rounded-2xl border border-gray-200/80 shadow-xs">
        {/* Search Input */}
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by event, community, city, or country..."
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
              filterTab === 'all'
                ? 'bg-[#1E1B18] text-white shadow-xs'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            Upcoming
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('this-month')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
              filterTab === 'this-month'
                ? 'bg-[#1E1B18] text-white shadow-xs'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            This Month
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('past')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
              filterTab === 'past'
                ? 'bg-[#1E1B18] text-white shadow-xs'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            Past Events
          </button>
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 p-8">
          <div className="w-16 h-16 rounded-full bg-amber-50 text-[#C49232] mx-auto flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No events found</h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
            {searchQuery
              ? `We couldn't find any events matching "${searchQuery}". Try a different keyword.`
              : 'There are no upcoming events listed right now. Be the first to host one!'}
          </p>
          <Link
            href="/events/create"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C49232] hover:bg-[#b0832d] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md"
          >
            <Plus className="w-4 h-4" /> Host an Event
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredEvents.map((event) => {
              const eventDateObj = new Date(event.eventDate);
              const isPast = eventDateObj < now;
              const spotsLeft = event.capacity ? event.capacity - event.rsvpCount : null;

              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl border border-gray-200/90 shadow-sm hover:shadow-xl hover:border-[#C49232]/40 transition-all duration-300 flex flex-col overflow-hidden group"
                >
                  {/* Cover Photo / Header Banner */}
                  <div className="relative h-48 w-full bg-gradient-to-br from-[#1E1B18] via-slate-900 to-amber-950 overflow-hidden">
                    {event.coverPhotoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={event.coverPhotoUrl}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center opacity-30">
                        <Calendar className="w-20 h-20 text-amber-200/40" />
                      </div>
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                    {/* Community Pill Floating at top */}
                    <div className="absolute top-3.5 left-3.5 z-10">
                      <Link
                        href={`/community/${event.communitySlug}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#1E1B18] hover:bg-white text-xs font-bold tracking-tight shadow-md transition-all hover:scale-105"
                      >
                        <span className="text-sm leading-none">{getFlag(event.communityCountry)}</span>
                        <span className="truncate max-w-[170px]">{event.communityName}</span>
                      </Link>
                    </div>

                    {/* Spots or Status Badge Floating top right */}
                    <div className="absolute top-3.5 right-3.5 z-10">
                      {isPast ? (
                        <span className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-sm text-slate-300 text-[10px] font-bold uppercase tracking-wider">
                          Past Event
                        </span>
                      ) : spotsLeft !== null && spotsLeft <= 5 && spotsLeft > 0 ? (
                        <span className="px-2.5 py-1 rounded-full bg-red-500/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider animate-pulse">
                          {spotsLeft} spots left!
                        </span>
                      ) : spotsLeft !== null && spotsLeft <= 0 ? (
                        <span className="px-2.5 py-1 rounded-full bg-slate-800/90 backdrop-blur-sm text-red-300 text-[10px] font-bold uppercase tracking-wider">
                          Full
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-[#C49232]/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider">
                          RSVP Open
                        </span>
                      )}
                    </div>

                    {/* Date Badge floating at bottom of image */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-amber-200">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {eventDateObj.toLocaleString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      {/* Event Title */}
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#C49232] transition-colors leading-snug line-clamp-2">
                        {event.title}
                      </h3>

                      {/* Location & Details */}
                      <div className="space-y-1.5 text-xs text-gray-500">
                        {event.location && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#C49232] shrink-0" />
                            <span className="truncate">{event.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#C49232] shrink-0" />
                          <span>
                            {event.rsvpCount} RSVP{event.rsvpCount !== 1 ? 's' : ''}
                            {event.capacity ? ` · Limit ${event.capacity}` : ' · Unlimited'}
                          </span>
                        </div>
                      </div>

                      {/* Description snippet */}
                      {event.description && (
                        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed pt-1">
                          {event.description}
                        </p>
                      )}
                    </div>

                    {/* Card Footer: Community Attribution + Full-width RSVP Button */}
                    <div className="pt-3.5 border-t border-gray-100 space-y-3">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span className="truncate">
                          Hosted by{' '}
                          <Link
                            href={`/community/${event.communitySlug}`}
                            className="font-bold text-gray-800 hover:text-[#C49232] transition-colors underline"
                          >
                            {event.communityName}
                          </Link>
                        </span>
                        {spotsLeft !== null && spotsLeft <= 5 && spotsLeft > 0 && (
                          <span className="text-red-500 font-bold text-[11px] shrink-0">
                            Only {spotsLeft} left
                          </span>
                        )}
                      </div>

                      <RsvpModal
                        eventId={event.id}
                        eventTitle={event.title}
                        eventDate={event.eventDate}
                        eventLocation={event.location || undefined}
                        eventSlug={event.slug}
                        spotsLeft={spotsLeft}
                        buttonClassName="w-full bg-[#C49232] hover:bg-[#b0832d] text-white font-bold py-3 px-5 rounded-full transition-all shadow-sm hover:shadow-md cursor-pointer flex items-center justify-center gap-2 text-xs uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

