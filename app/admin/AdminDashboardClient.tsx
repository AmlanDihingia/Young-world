'use client';

import { useState, useMemo, useTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Users,
  Calendar,
  Shield,
  Search,
  Download,
  Filter,
  ExternalLink,
  Image as ImageIcon,
  MessageSquare,
  Clock,
  MapPin,
  ChevronRight,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle2,
  Phone,
  Mail,
  UserCheck,
  Send,
  X,
  FileSpreadsheet,
  Ticket,
  QrCode,
  ArrowUpDown,
  Building,
  Copy,
  Check,
} from 'lucide-react';
import HideButton from './HideButton';
import DeleteButton from './DeleteButton';
import { deleteProfile, toggleHideProfile, deleteJoinRequest } from './actions';
import { toggleAttendeeCheckIn, deleteRsvp } from './events/actions';

type Profile = {
  id: string;
  full_name: string | null;
  mobile: string | null;
  social_url: string | null;
  city: string | null;
  country: string | null;
  community_type: string | null;
  community_role: string | null;
  community_insta: string | null;
  story: string | null;
  profile_photo_url: string | null;
  community_photo_url: string | null;
  is_hidden: boolean | null;
  created_at: string;
};

type JoinRequest = {
  id: string;
  community_name: string;
  community_slug: string | null;
  full_name: string;
  email: string;
  whatsapp_number: string;
  age: string | null;
  city: string | null;
  country: string | null;
  reason: string | null;
  created_at: string;
};

type RsvpItem = {
  id: string;
  name: string;
  email: string;
  phone: string;
  pass_code: string;
  checked_in: boolean;
  created_at: string;
};

type EventItem = {
  id: string;
  slug: string;
  title: string;
  community_slug: string;
  description: string | null;
  event_date: string;
  location: string | null;
  capacity: number | null;
  is_published: boolean;
  rsvps?: RsvpItem[];
};

type Props = {
  userEmail: string;
  profiles: Profile[];
  joinRequests: JoinRequest[];
  events: EventItem[];
};

function getInitials(name: string | null) {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

const COLOR_CLASSES = [
  'bg-blue-100 text-blue-700 border-blue-200',
  'bg-indigo-100 text-indigo-700 border-indigo-200',
  'bg-violet-100 text-violet-700 border-violet-200',
  'bg-purple-100 text-purple-700 border-purple-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-rose-100 text-rose-700 border-rose-200',
];

function getColorClass(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLOR_CLASSES[Math.abs(hash) % COLOR_CLASSES.length];
}

export default function AdminDashboardClient({
  userEmail,
  profiles,
  joinRequests,
  events,
}: Props) {
  const [activeTab, setActiveTab] = useState<'profiles' | 'requests' | 'events'>('profiles');

  // Search & Filters for Profiles
  const [profileSearch, setProfileSearch] = useState('');
  const [communityFilter, setCommunityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'VISIBLE' | 'HIDDEN'>('ALL');
  const [sortOrder, setSortOrder] = useState<'NEWEST' | 'OLDEST' | 'NAME_ASC'>('NEWEST');

  // Search & Filters for Join Requests
  const [requestSearch, setRequestSearch] = useState('');
  const [requestCommunityFilter, setRequestCommunityFilter] = useState('ALL');

  // Detail Modal State
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<JoinRequest | null>(null);

  // Deletion pending for Join Request
  const [isDeletingRequest, startRequestTransition] = useTransition();

  // Selected Event for Attendees Roster Modal
  const [selectedEventIdForAttendees, setSelectedEventIdForAttendees] = useState<string | null>(null);
  const [attendeeSearchQuery, setAttendeeSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isUpdatingCheckIn, startCheckInTransition] = useTransition();

  const selectedEventForAttendees = useMemo(() => {
    return events.find((e) => e.id === selectedEventIdForAttendees) || null;
  }, [events, selectedEventIdForAttendees]);

  const filteredAttendees = useMemo(() => {
    if (!selectedEventForAttendees?.rsvps) return [];
    if (!attendeeSearchQuery.trim()) return selectedEventForAttendees.rsvps;
    const q = attendeeSearchQuery.toLowerCase();
    return selectedEventForAttendees.rsvps.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.pass_code.toLowerCase().includes(q)
    );
  }, [selectedEventForAttendees, attendeeSearchQuery]);

  // Metrics calculations
  const sevenDaysAgo = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d;
  }, []);

  const recentRegistrations = useMemo(() => {
    return profiles.filter((p) => new Date(p.created_at) >= sevenDaysAgo).length;
  }, [profiles, sevenDaysAgo]);

  const uniqueCommunities = useMemo(() => {
    const set = new Set<string>();
    profiles.forEach((p) => {
      if (p.community_type && p.community_type.trim() !== '') {
        set.add(p.community_type.trim());
      }
    });
    return Array.from(set).sort();
  }, [profiles]);

  const uniqueRequestCommunities = useMemo(() => {
    const set = new Set<string>();
    joinRequests.forEach((r) => {
      if (r.community_name && r.community_name.trim() !== '') {
        set.add(r.community_name.trim());
      }
    });
    return Array.from(set).sort();
  }, [joinRequests]);

  const totalRSVPs = useMemo(() => {
    return events.reduce((sum, e) => sum + (e.rsvps?.length || 0), 0);
  }, [events]);

  const totalCheckedIn = useMemo(() => {
    return events.reduce(
      (sum, e) => sum + (e.rsvps?.filter((r) => r.checked_in)?.length || 0),
      0
    );
  }, [events]);

  // Filtered profiles
  const filteredProfiles = useMemo(() => {
    return profiles
      .filter((p) => {
        // Community filter
        if (communityFilter !== 'ALL' && p.community_type !== communityFilter) {
          return false;
        }
        // Status filter
        if (statusFilter === 'VISIBLE' && p.is_hidden) return false;
        if (statusFilter === 'HIDDEN' && !p.is_hidden) return false;

        // Search
        if (profileSearch.trim()) {
          const q = profileSearch.toLowerCase();
          const matches =
            (p.full_name && p.full_name.toLowerCase().includes(q)) ||
            (p.mobile && p.mobile.toLowerCase().includes(q)) ||
            (p.city && p.city.toLowerCase().includes(q)) ||
            (p.country && p.country.toLowerCase().includes(q)) ||
            (p.community_type && p.community_type.toLowerCase().includes(q)) ||
            (p.community_role && p.community_role.toLowerCase().includes(q)) ||
            (p.story && p.story.toLowerCase().includes(q)) ||
            p.id.toLowerCase().includes(q);
          if (!matches) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'NEWEST') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        if (sortOrder === 'OLDEST') {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        if (sortOrder === 'NAME_ASC') {
          return (a.full_name || '').localeCompare(b.full_name || '');
        }
        return 0;
      });
  }, [profiles, communityFilter, statusFilter, profileSearch, sortOrder]);

  // Filtered Join Requests
  const filteredRequests = useMemo(() => {
    return joinRequests.filter((r) => {
      if (requestCommunityFilter !== 'ALL' && r.community_name !== requestCommunityFilter) {
        return false;
      }
      if (requestSearch.trim()) {
        const q = requestSearch.toLowerCase();
        return (
          r.full_name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.whatsapp_number.toLowerCase().includes(q) ||
          (r.city && r.city.toLowerCase().includes(q)) ||
          (r.country && r.country.toLowerCase().includes(q)) ||
          (r.reason && r.reason.toLowerCase().includes(q)) ||
          r.community_name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [joinRequests, requestCommunityFilter, requestSearch]);

  // Export Profiles to CSV
  const handleExportProfilesCSV = () => {
    const headers = [
      'ID',
      'Full Name',
      'Mobile',
      'City',
      'Country',
      'Community Type',
      'Community Role',
      'Social URL',
      'Community Instagram',
      'Is Hidden',
      'Created At',
      'Story',
    ];

    const rows = filteredProfiles.map((p) => [
      `"${p.id}"`,
      `"${(p.full_name || '').replace(/"/g, '""')}"`,
      `"${(p.mobile || '').replace(/"/g, '""')}"`,
      `"${(p.city || '').replace(/"/g, '""')}"`,
      `"${(p.country || '').replace(/"/g, '""')}"`,
      `"${(p.community_type || '').replace(/"/g, '""')}"`,
      `"${(p.community_role || '').replace(/"/g, '""')}"`,
      `"${(p.social_url || '').replace(/"/g, '""')}"`,
      `"${(p.community_insta || '').replace(/"/g, '""')}"`,
      p.is_hidden ? 'Yes' : 'No',
      `"${p.created_at}"`,
      `"${(p.story || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `young_world_members_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Join Requests to CSV
  const handleExportRequestsCSV = () => {
    const headers = [
      'Full Name',
      'Community Name',
      'Email',
      'WhatsApp',
      'Age',
      'City',
      'Country',
      'Submitted At',
      'Reason',
    ];

    const rows = filteredRequests.map((r) => [
      `"${(r.full_name || '').replace(/"/g, '""')}"`,
      `"${(r.community_name || '').replace(/"/g, '""')}"`,
      `"${(r.email || '').replace(/"/g, '""')}"`,
      `"${(r.whatsapp_number || '').replace(/"/g, '""')}"`,
      `"${(r.age || '').replace(/"/g, '""')}"`,
      `"${(r.city || '').replace(/"/g, '""')}"`,
      `"${(r.country || '').replace(/"/g, '""')}"`,
      `"${r.created_at}"`,
      `"${(r.reason || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `community_join_requests_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle delete join request
  const handleDeleteRequest = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete the join request from ${name}?`)) {
      startRequestTransition(async () => {
        await deleteJoinRequest(id);
        if (selectedRequest?.id === id) {
          setSelectedRequest(null);
        }
      });
    }
  };

  // Attendee helper handlers
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleToggleCheckIn = (rsvpId: string, currentStatus: boolean) => {
    startCheckInTransition(async () => {
      await toggleAttendeeCheckIn(rsvpId, !currentStatus);
    });
  };

  const handleDeleteAttendee = (rsvpId: string, attendeeName: string) => {
    if (window.confirm(`Are you sure you want to cancel the registration for ${attendeeName}?`)) {
      startCheckInTransition(async () => {
        await deleteRsvp(rsvpId);
      });
    }
  };

  const handleExportAttendeesCSV = () => {
    if (!selectedEventForAttendees) return;
    const headers = ['Attendee Name', 'Email', 'Phone', 'Pass Code', 'Checked In', 'Booked At'];
    const rows = (selectedEventForAttendees.rsvps || []).map((r) => [
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.email.replace(/"/g, '""')}"`,
      `"${r.phone.replace(/"/g, '""')}"`,
      `"${r.pass_code}"`,
      r.checked_in ? 'Yes' : 'No',
      `"${r.created_at}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `attendees_${selectedEventForAttendees.slug}_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-24 selection:bg-blue-100">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left brand */}
            <div className="flex items-center gap-6">
              <Link href="/dashboard" className="flex items-center gap-2 group">
                <div className="relative w-28 h-8">
                  <Image
                    src="/logo.png"
                    alt="Young World Logo"
                    fill
                    className="object-contain object-left opacity-90 group-hover:opacity-100 transition-opacity"
                  />
                </div>
              </Link>
              <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />
              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Shield className="w-4 h-4 text-[#C49232]" />
                Executive Console
              </div>
            </div>

            {/* Right quick actions */}
            <div className="flex items-center gap-3 sm:gap-5">
              <Link
                href="/admin/events"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                <Calendar className="w-3.5 h-3.5 text-[#C49232]" />
                <span>Events</span>
              </Link>

              <Link
                href="/admin/check-in"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Check-In Scanner</span>
              </Link>

              <div className="hidden md:flex items-center gap-2 border-l border-slate-200 pl-4">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
                <span className="text-xs font-medium text-slate-600">{userEmail}</span>
              </div>

              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Page Title & Quick Actions */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Admin Command Center
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Live directory, membership applications, and RSVP event management.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/events"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#C49232] text-white hover:bg-[#b08127] shadow-sm transition-all"
            >
              <Ticket className="w-4 h-4" />
              Create Event
            </Link>
          </div>
        </div>

        {/* Executive Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Members */}
          <div
            onClick={() => setActiveTab('profiles')}
            className={`cursor-pointer bg-white p-5 rounded-2xl border transition-all shadow-xs hover:shadow-md ${
              activeTab === 'profiles' ? 'border-[#C49232] ring-2 ring-[#C49232]/20' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Members</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{profiles.length}</span>
              {recentRegistrations > 0 && (
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  +{recentRegistrations} this week
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
              <span>{profiles.filter((p) => !p.is_hidden).length} active</span>
              <span>•</span>
              <span>{profiles.filter((p) => p.is_hidden).length} hidden</span>
            </div>
          </div>

          {/* Active Communities */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">Communities</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-[#C49232]">
                <Building className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{uniqueCommunities.length}</span>
              <span className="text-xs text-slate-500">Hubs cataloged</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 truncate">
              {uniqueCommunities.slice(0, 3).join(', ')}
              {uniqueCommunities.length > 3 && ` +${uniqueCommunities.length - 3} more`}
            </div>
          </div>

          {/* Join Requests */}
          <div
            onClick={() => setActiveTab('requests')}
            className={`cursor-pointer bg-white p-5 rounded-2xl border transition-all shadow-xs hover:shadow-md ${
              activeTab === 'requests' ? 'border-[#C49232] ring-2 ring-[#C49232]/20' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">Join Requests</span>
              <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                <Send className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{joinRequests.length}</span>
              <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                Applications
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
              <span>Community interest</span>
              <span className="font-semibold text-purple-600 hover:underline">Review &rarr;</span>
            </div>
          </div>

          {/* Events & RSVPs */}
          <div
            onClick={() => setActiveTab('events')}
            className={`cursor-pointer bg-white p-5 rounded-2xl border transition-all shadow-xs hover:shadow-md ${
              activeTab === 'events' ? 'border-[#C49232] ring-2 ring-[#C49232]/20' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">Tickets & RSVPs</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Ticket className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{totalRSVPs}</span>
              <span className="text-xs text-slate-500">across {events.length} events</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-emerald-700 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {totalCheckedIn} checked in
              </span>
              <span className="font-semibold text-[#C49232] hover:underline">Manage &rarr;</span>
            </div>
          </div>
        </div>

        {/* View Selection Tabs */}
        <div className="border-b border-slate-200">
          <div className="flex gap-2 sm:gap-6 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('profiles')}
              className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'profiles'
                  ? 'border-[#C49232] text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              Roll Call Directory
              <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-700">
                {profiles.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('requests')}
              className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'requests'
                  ? 'border-[#C49232] text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Send className="w-4 h-4" />
              Community Join Requests
              <span
                className={`px-2 py-0.5 text-xs rounded-full ${
                  joinRequests.length > 0
                    ? 'bg-purple-100 text-purple-700 font-bold'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {joinRequests.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('events')}
              className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'events'
                  ? 'border-[#C49232] text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Events & Ticketing
              <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-700">
                {events.length}
              </span>
            </button>
          </div>
        </div>

        {/* TAB 1: PROFILES DIRECTORY */}
        {activeTab === 'profiles' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            {/* Filter Toolbar */}
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {/* Search input with live search */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={profileSearch}
                  onChange={(e) => setProfileSearch(e.target.value)}
                  placeholder="Search by name, city, phone, community, story..."
                  className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C49232] focus:border-transparent transition-all"
                />
                {profileSearch && (
                  <button
                    onClick={() => setProfileSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filters & Export */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {/* Community filter */}
                <select
                  value={communityFilter}
                  onChange={(e) => setCommunityFilter(e.target.value)}
                  className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                >
                  <option value="ALL">All Communities</option>
                  {uniqueCommunities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                {/* Status filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                >
                  <option value="ALL">All Status</option>
                  <option value="VISIBLE">Visible Only</option>
                  <option value="HIDDEN">Hidden Only</option>
                </select>

                {/* Sort order */}
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as any)}
                  className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                >
                  <option value="NEWEST">Newest First</option>
                  <option value="OLDEST">Oldest First</option>
                  <option value="NAME_ASC">Name (A-Z)</option>
                </select>

                {/* Export CSV */}
                <button
                  onClick={handleExportProfilesCSV}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
                  title="Export filtered profiles to CSV"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Results Counter */}
            <div className="px-6 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing <strong>{filteredProfiles.length}</strong> of{' '}
                <strong>{profiles.length}</strong> members
              </span>
              {(profileSearch || communityFilter !== 'ALL' || statusFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setProfileSearch('');
                    setCommunityFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                  className="text-[#C49232] hover:underline font-medium"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {/* Profiles Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse whitespace-nowrap">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-3.5">User Profile</th>
                    <th className="px-6 py-3.5">Contact & Social</th>
                    <th className="px-6 py-3.5">Location</th>
                    <th className="px-6 py-3.5">Community & Role</th>
                    <th className="px-6 py-3.5 min-w-[200px]">Story</th>
                    <th className="px-6 py-3.5">Media</th>
                    <th className="px-6 py-3.5">Registered</th>
                    <th className="px-4 py-3.5 text-right sticky right-0 bg-slate-50 z-10 border-l border-slate-200 shadow-[-4px_0_12px_rgba(0,0,0,0.02)]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProfiles.length > 0 ? (
                    filteredProfiles.map((profile) => (
                      <tr
                        key={profile.id}
                        className={`hover:bg-slate-50/80 transition-colors group ${
                          profile.is_hidden ? 'bg-amber-50/30' : ''
                        }`}
                      >
                        {/* User Profile */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-bold shrink-0 ${getColorClass(
                                profile.full_name || profile.id
                              )}`}
                            >
                              {getInitials(profile.full_name)}
                            </div>
                            <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-900">
                                  {profile.full_name || 'Anonymous'}
                                </span>
                                {profile.is_hidden && (
                                  <span className="px-1.5 py-0.2 text-[10px] font-medium bg-amber-100 text-amber-800 rounded">
                                    Hidden
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {profile.id.substring(0, 8)}...
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            {profile.mobile ? (
                              <a
                                href={`tel:${profile.mobile}`}
                                className="text-slate-700 hover:text-blue-600 text-xs font-medium flex items-center gap-1.5"
                              >
                                <Phone className="w-3 h-3 text-slate-400" />
                                {profile.mobile}
                              </a>
                            ) : (
                              <span className="text-slate-400 text-xs italic">No phone</span>
                            )}
                            {profile.social_url && (
                              <a
                                href={profile.social_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 text-[11px] font-medium flex items-center gap-1 transition-colors"
                              >
                                Instagram <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </td>

                        {/* Location */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <div className="flex flex-col">
                              <span className="text-slate-900 font-medium text-xs">
                                {profile.city || '-'}
                              </span>
                              <span className="text-slate-500 text-[11px]">
                                {profile.country || '-'}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Community */}
                        <td className="px-6 py-4">
                          <div className="flex flex-col items-start gap-1">
                            {profile.community_type ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                                {profile.community_type}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">-</span>
                            )}
                            {profile.community_role && (
                              <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                                {profile.community_role}
                              </span>
                            )}
                            {profile.community_insta && (
                              <a
                                href={profile.community_insta}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-600 hover:text-emerald-800 text-[11px] font-medium flex items-center gap-1"
                              >
                                Hub IG <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </td>

                        {/* Story */}
                        <td className="px-6 py-4 whitespace-normal min-w-[200px] max-w-[260px]">
                          {profile.story ? (
                            <button
                              onClick={() => setSelectedProfile(profile)}
                              className="text-left text-xs text-slate-600 hover:text-slate-900 line-clamp-2 cursor-pointer group-hover:text-slate-900"
                              title="Click to view full profile story"
                            >
                              &quot;{profile.story}&quot;
                            </button>
                          ) : (
                            <span className="text-slate-400 text-xs italic">-</span>
                          )}
                        </td>

                        {/* Media */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {profile.profile_photo_url ? (
                              <a
                                href={profile.profile_photo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300 transition-all shadow-2xs"
                                title="View Member Photo"
                              >
                                <ImageIcon className="w-4 h-4" />
                              </a>
                            ) : (
                              <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-300">
                                <ImageIcon className="w-4 h-4 opacity-50" />
                              </div>
                            )}

                            {profile.community_photo_url ? (
                              <a
                                href={profile.community_photo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 transition-all shadow-2xs"
                                title="View Community Photo"
                              >
                                <Users className="w-4 h-4" />
                              </a>
                            ) : (
                              <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-300">
                                <Users className="w-4 h-4 opacity-50" />
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Created At */}
                        <td className="px-6 py-4">
                          <div className="flex flex-col text-xs">
                            <span className="text-slate-900 font-medium">
                              {profile.created_at.split('T')[0]}
                            </span>
                            <span className="text-slate-400 text-[11px]">
                              {profile.created_at.split('T')[1].substring(0, 5)}
                            </span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-4 text-right sticky right-0 bg-white group-hover:bg-slate-50/80 transition-colors z-10 border-l border-slate-100 shadow-[-4px_0_12px_rgba(0,0,0,0.02)]">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setSelectedProfile(profile)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                              title="Inspect Full Details"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                            <Link
                              href={`/admin/community/${profile.id}`}
                              className="inline-flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title="Edit Community Profile"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                              </svg>
                            </Link>
                            <HideButton
                              id={profile.id}
                              isHidden={profile.is_hidden || false}
                              onToggle={toggleHideProfile}
                            />
                            <DeleteButton id={profile.id} onDelete={deleteProfile} />
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-3 text-slate-400">
                            <Search className="w-6 h-6" />
                          </div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            No matching members found
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 max-w-sm">
                            Try adjusting your search terms or clearing the community and status
                            filters.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: COMMUNITY JOIN REQUESTS */}
        {activeTab === 'requests' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            {/* Toolbar */}
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={requestSearch}
                  onChange={(e) => setRequestSearch(e.target.value)}
                  placeholder="Search applicants, emails, whatsapp, reasons..."
                  className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C49232] focus:border-transparent transition-all"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <select
                  value={requestCommunityFilter}
                  onChange={(e) => setRequestCommunityFilter(e.target.value)}
                  className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                >
                  <option value="ALL">All Communities</option>
                  {uniqueRequestCommunities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleExportRequestsCSV}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Join Requests Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse whitespace-nowrap">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-3.5">Applicant</th>
                    <th className="px-6 py-3.5">Target Community</th>
                    <th className="px-6 py-3.5">WhatsApp</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Location & Age</th>
                    <th className="px-6 py-3.5 min-w-[220px]">Motivation / Reason</th>
                    <th className="px-6 py-3.5">Applied Date</th>
                    <th className="px-4 py-3.5 text-right sticky right-0 bg-slate-50 z-10 border-l border-slate-200 shadow-[-4px_0_12px_rgba(0,0,0,0.02)]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRequests.length > 0 ? (
                    filteredRequests.map((req) => {
                      const cleanWhatsApp = req.whatsapp_number.replace(/[^0-9]/g, '');
                      return (
                        <tr key={req.id} className="hover:bg-slate-50/80 transition-colors group">
                          {/* Applicant */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                                {getInitials(req.full_name)}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-semibold text-slate-900">{req.full_name}</span>
                                {req.age && (
                                  <span className="text-[11px] text-slate-500">{req.age} yrs old</span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Target Community */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-[#C49232] text-xs">
                                {req.community_name}
                              </span>
                              {req.community_slug && (
                                <Link
                                  href={`/community/${req.community_slug}`}
                                  target="_blank"
                                  className="text-[11px] text-slate-400 hover:text-slate-700 flex items-center gap-1"
                                >
                                  View Page <ExternalLink className="w-3 h-3" />
                                </Link>
                              )}
                            </div>
                          </td>

                          {/* WhatsApp */}
                          <td className="px-6 py-4">
                            <a
                              href={`https://wa.me/${cleanWhatsApp}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                            >
                              <Phone className="w-3 h-3" />
                              {req.whatsapp_number}
                            </a>
                          </td>

                          {/* Email */}
                          <td className="px-6 py-4">
                            <a
                              href={`mailto:${req.email}`}
                              className="text-xs text-blue-600 hover:underline flex items-center gap-1.5 font-medium"
                            >
                              <Mail className="w-3 h-3 text-slate-400" />
                              {req.email}
                            </a>
                          </td>

                          {/* Location */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1 text-xs text-slate-700">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>
                                {req.city || '-'}, {req.country || '-'}
                              </span>
                            </div>
                          </td>

                          {/* Reason */}
                          <td className="px-6 py-4 whitespace-normal min-w-[220px] max-w-[280px]">
                            {req.reason ? (
                              <button
                                onClick={() => setSelectedRequest(req)}
                                className="text-left text-xs text-slate-600 hover:text-slate-900 line-clamp-2 cursor-pointer"
                                title="Click to view full application text"
                              >
                                &quot;{req.reason}&quot;
                              </button>
                            ) : (
                              <span className="text-slate-400 text-xs italic">-</span>
                            )}
                          </td>

                          {/* Date */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col text-xs">
                              <span className="text-slate-900 font-medium">
                                {req.created_at.split('T')[0]}
                              </span>
                              <span className="text-slate-400 text-[11px]">
                                {req.created_at.split('T')[1]?.substring(0, 5)}
                              </span>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-4 text-right sticky right-0 bg-white group-hover:bg-slate-50/80 transition-colors z-10 border-l border-slate-100 shadow-[-4px_0_12px_rgba(0,0,0,0.02)]">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => setSelectedRequest(req)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                title="View Application Details"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteRequest(req.id, req.full_name)}
                                disabled={isDeletingRequest}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                title="Delete Join Request"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-3 text-slate-400">
                            <Send className="w-6 h-6" />
                          </div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            No join requests found
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 max-w-sm">
                            When users submit a &quot;Join Community&quot; form on any community
                            page, their requests will appear here.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: EVENTS & TICKETING */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            {/* Header with Quick Jump */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Events Management & Door Check-In</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  View upcoming events, RSVP capacities, and live check-in counters.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/admin/events"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#C49232] text-white hover:bg-[#b08127] transition-all shadow-xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Manage / Create Events
                </Link>
                <Link
                  href="/admin/check-in"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-all shadow-xs"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  Launch Scanner
                </Link>
              </div>
            </div>

            {/* Events Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {events.length > 0 ? (
                events.map((event) => {
                  const now = new Date();
                  const isPast = new Date(event.event_date) < now;
                  const rsvpCount = event.rsvps?.length || 0;
                  const checkedInCount = event.rsvps?.filter((r) => r.checked_in)?.length || 0;
                  const percentFilled = event.capacity
                    ? Math.min(100, Math.round((rsvpCount / event.capacity) * 100))
                    : null;

                  return (
                    <div
                      key={event.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
                    >
                      <div>
                        {/* Top status */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#C49232] bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                            {event.community_slug}
                          </span>

                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              isPast
                                ? 'bg-slate-100 text-slate-500'
                                : event.is_published
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {isPast ? 'Past Event' : event.is_published ? 'Live & Published' : 'Draft'}
                          </span>
                        </div>

                        {/* Event Title */}
                        <h3 className="font-bold text-slate-900 text-base line-clamp-1">
                          {event.title}
                        </h3>

                        {/* Date & Location */}
                        <div className="mt-2 space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>
                              {new Date(event.event_date).toLocaleDateString(undefined, {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>

                          {event.location && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{event.location}</span>
                            </div>
                          )}
                        </div>

                        {/* Capacity meter */}
                        <div
                          onClick={() => setSelectedEventIdForAttendees(event.id)}
                          className="mt-4 pt-4 border-t border-slate-100 cursor-pointer group/capacity hover:bg-slate-50/80 p-2 -mx-2 rounded-xl transition-colors"
                          title="Click to view attendee roster and credentials"
                        >
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-[#C49232]" />
                              <span>RSVPs Booked</span>
                            </span>
                            <span className="font-bold text-slate-900 group-hover/capacity:text-[#C49232] transition-colors flex items-center gap-1">
                              {rsvpCount}
                              {event.capacity ? ` / ${event.capacity}` : ' (unlimited)'}
                              <span className="text-[11px] text-blue-600 font-semibold underline ml-1">View list &rarr;</span>
                            </span>
                          </div>

                          {percentFilled !== null && (
                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-2 rounded-full transition-all ${
                                  percentFilled >= 100
                                    ? 'bg-rose-500'
                                    : percentFilled > 75
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
                                }`}
                                style={{ width: `${percentFilled}%` }}
                              />
                            </div>
                          )}

                          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                            <span>Checked-in at door:</span>
                            <span className="font-semibold text-emerald-700">
                              {checkedInCount} / {rsvpCount}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <Link
                          href={`/community/${event.community_slug}`}
                          target="_blank"
                          className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
                        >
                          Community <ExternalLink className="w-3 h-3" />
                        </Link>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedEventIdForAttendees(event.id)}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors flex items-center gap-1"
                            title="View registered attendees and credentials"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>Attendees ({rsvpCount})</span>
                          </button>
                          <Link
                            href="/admin/events"
                            className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                          >
                            Edit
                          </Link>
                          <Link
                            href="/admin/check-in"
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                          >
                            Check-In
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center">
                  <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-semibold text-slate-900">No events yet</h3>
                  <p className="text-xs text-slate-500 mt-1 mb-4">
                    Create your first community event with RSVP limits and digital QR ticketing.
                  </p>
                  <Link
                    href="/admin/events"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#C49232] text-white hover:bg-[#b08127]"
                  >
                    <Ticket className="w-4 h-4" />
                    Create First Event
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* DETAIL MODAL: PROFILE INSPECTION */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${getColorClass(
                    selectedProfile.full_name || selectedProfile.id
                  )}`}
                >
                  {getInitials(selectedProfile.full_name)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg leading-tight">
                    {selectedProfile.full_name || 'Anonymous User'}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">ID: {selectedProfile.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProfile(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl">
                <div>
                  <span className="text-slate-400 font-medium uppercase text-[10px] block">
                    Phone
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProfile.mobile || 'Not provided'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium uppercase text-[10px] block">
                    Location
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProfile.city || '-'}, {selectedProfile.country || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium uppercase text-[10px] block">
                    Community
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProfile.community_type || 'None'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium uppercase text-[10px] block">
                    Role
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedProfile.community_role || 'Member'}
                  </span>
                </div>
              </div>

              {/* Story */}
              {selectedProfile.story && (
                <div>
                  <span className="text-slate-500 font-semibold block mb-1 text-xs">Story / Bio:</span>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-700 leading-relaxed text-xs">
                    {selectedProfile.story}
                  </div>
                </div>
              )}

              {/* Socials & Media */}
              <div className="flex flex-wrap gap-2 pt-2">
                {selectedProfile.social_url && (
                  <a
                    href={selectedProfile.social_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100 transition-colors"
                  >
                    Instagram Profile <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selectedProfile.community_insta && (
                  <a
                    href={selectedProfile.community_insta}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition-colors"
                  >
                    Community Instagram <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selectedProfile.profile_photo_url && (
                  <a
                    href={selectedProfile.profile_photo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-colors"
                  >
                    <ImageIcon className="w-3 h-3" /> Member Photo
                  </a>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <Link
                href={`/admin/community/${selectedProfile.id}`}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Edit Complete Community Page &rarr;
              </Link>
              <button
                onClick={() => setSelectedProfile(null)}
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL: JOIN REQUEST INSPECTION */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm">
                  {getInitials(selectedRequest.full_name)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg leading-tight">
                    {selectedRequest.full_name}
                  </h3>
                  <p className="text-xs text-[#C49232] font-semibold">
                    Requested to join: {selectedRequest.community_name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl">
                <div>
                  <span className="text-slate-400 font-medium uppercase text-[10px] block">
                    Email
                  </span>
                  <a
                    href={`mailto:${selectedRequest.email}`}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    {selectedRequest.email}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 font-medium uppercase text-[10px] block">
                    WhatsApp
                  </span>
                  <a
                    href={`https://wa.me/${selectedRequest.whatsapp_number.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-600 hover:underline"
                  >
                    {selectedRequest.whatsapp_number}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 font-medium uppercase text-[10px] block">
                    Age
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedRequest.age || 'Not specified'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium uppercase text-[10px] block">
                    Location
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedRequest.city || '-'}, {selectedRequest.country || '-'}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-slate-500 font-semibold block mb-1 text-xs">
                  Motivation / Why they want to join:
                </span>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-slate-800 leading-relaxed text-xs italic">
                  &quot;{selectedRequest.reason || 'No reason provided.'}&quot;
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <a
                href={`https://wa.me/${selectedRequest.whatsapp_number.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
              >
                <Phone className="w-3.5 h-3.5" />
                Contact on WhatsApp
              </a>
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL: ATTENDEE ROSTER & CREDENTIALS */}
      {selectedEventForAttendees && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 flex items-start justify-between bg-slate-50/50">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C49232] bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    {selectedEventForAttendees.community_slug}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-semibold text-slate-500">Attendee Roster & Credentials</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{selectedEventForAttendees.title}</h2>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(selectedEventForAttendees.event_date).toLocaleString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {selectedEventForAttendees.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {selectedEventForAttendees.location}
                    </span>
                  )}
                  <span className="font-semibold text-slate-800">
                    {selectedEventForAttendees.rsvps?.length || 0} Registered
                    {selectedEventForAttendees.capacity ? ` / ${selectedEventForAttendees.capacity} Cap` : ''}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportAttendeesCSV}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
                  title="Download CSV of attendees"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedEventIdForAttendees(null);
                    setAttendeeSearchQuery('');
                  }}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Search toolbar */}
            <div className="p-4 border-b border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={attendeeSearchQuery}
                  onChange={(e) => setAttendeeSearchQuery(e.target.value)}
                  placeholder="Search attendee name, email, phone, pass code..."
                  className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-200 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                />
              </div>

              <div className="text-xs text-slate-500 font-medium">
                Showing <strong>{filteredAttendees.length}</strong> of{' '}
                <strong>{selectedEventForAttendees.rsvps?.length || 0}</strong> registered attendees
              </div>
            </div>

            {/* Attendees List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[55vh]">
              {filteredAttendees.length > 0 ? (
                filteredAttendees.map((attendee) => {
                  const cleanPhone = attendee.phone ? attendee.phone.replace(/[^0-9]/g, '') : '';
                  return (
                    <div
                      key={attendee.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      {/* Left: Attendee info */}
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0 ${getColorClass(
                            attendee.name || attendee.email
                          )}`}
                        >
                          {getInitials(attendee.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-sm">{attendee.name}</span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                attendee.checked_in
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {attendee.checked_in ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  Checked In
                                </>
                              ) : (
                                'Not Checked In'
                              )}
                            </span>
                          </div>

                          {/* Contact Credentials */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1.5 text-xs">
                            {/* Email */}
                            <a
                              href={`mailto:${attendee.email}`}
                              className="text-slate-600 hover:text-blue-600 flex items-center gap-1 font-medium"
                            >
                              <Mail className="w-3 h-3 text-slate-400" />
                              {attendee.email}
                            </a>

                            {/* Phone */}
                            {attendee.phone && (
                              <div className="flex items-center gap-1.5">
                                <a
                                  href={`tel:${attendee.phone}`}
                                  className="text-slate-600 hover:text-slate-900 flex items-center gap-1 font-medium"
                                >
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  {attendee.phone}
                                </a>
                                {cleanPhone && (
                                  <a
                                    href={`https://wa.me/${cleanPhone}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-600 hover:text-emerald-700 font-semibold text-[11px] bg-emerald-50 px-1.5 py-0.5 rounded"
                                    title="Chat on WhatsApp"
                                  >
                                    WhatsApp
                                  </a>
                                )}
                              </div>
                            )}

                            {/* Booked at */}
                            <span className="text-[11px] text-slate-400">
                              Booked {new Date(attendee.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Pass Code & Actions */}
                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        {/* Pass code badge with copy button */}
                        <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                          <span className="px-2.5 py-1 text-xs font-mono font-bold text-slate-800 tracking-wider">
                            {attendee.pass_code}
                          </span>
                          <button
                            onClick={() => handleCopyCode(attendee.pass_code)}
                            className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition-colors border-l border-slate-200"
                            title="Copy Pass Code"
                          >
                            {copiedCode === attendee.pass_code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* View Live Ticket Card */}
                        <Link
                          href={`/event/${selectedEventForAttendees.slug}/pass?code=${attendee.pass_code}`}
                          target="_blank"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="View Attendee Pass"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>

                        {/* Toggle Check-In status button */}
                        <button
                          onClick={() => handleToggleCheckIn(attendee.id, attendee.checked_in)}
                          disabled={isUpdatingCheckIn}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors border ${
                            attendee.checked_in
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {attendee.checked_in ? 'Undo Check-In' : 'Check In'}
                        </button>

                        {/* Delete RSVP */}
                        <button
                          onClick={() => handleDeleteAttendee(attendee.id, attendee.name)}
                          disabled={isUpdatingCheckIn}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Cancel RSVP"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-12 text-center text-slate-400">
                  <Ticket className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium text-slate-700">No attendees found</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {attendeeSearchQuery
                      ? 'Try a different search term.'
                      : 'No one has registered for this event yet.'}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
              <div>
                Pass code format:{' '}
                <span className="font-mono font-semibold text-slate-700">YW-XXXXXX</span>
              </div>
              <button
                onClick={() => {
                  setSelectedEventIdForAttendees(null);
                  setAttendeeSearchQuery('');
                }}
                className="px-4 py-1.5 font-semibold rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
