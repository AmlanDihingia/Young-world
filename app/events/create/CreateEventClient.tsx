'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Users,
  Image as ImageIcon,
  FileText,
  Mail,
  User,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronLeft,
} from 'lucide-react';

import CommunitySelectDropdown, { CommunityOption } from '@/components/community-select-dropdown';
import QuickCommunityDrawer from '@/components/quick-community-drawer';
import EventOtpModal from '@/components/event-otp-modal';
import { sendEventOtpAction, verifyOtpAndCreateEventAction } from './actions';

interface CreateEventClientProps {
  initialCommunities: CommunityOption[];
  preselectedSlug?: string;
}

export default function CreateEventClient({
  initialCommunities,
  preselectedSlug = '',
}: CreateEventClientProps) {
  // Communities list (can be dynamically extended via the Drawer)
  const [communities, setCommunities] = useState<CommunityOption[]>(initialCommunities);
  const [selectedSlug, setSelectedSlug] = useState<string>(preselectedSlug);

  // Form State
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [coverPhotoUrl, setCoverPhotoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [organizerName, setOrganizerName] = useState('');
  const [organizerEmail, setOrganizerEmail] = useState('');

  // UI Flow State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [devOtp, setDevOtp] = useState<string | undefined>(undefined);
  const [isSendingOtp, startSendingOtp] = useTransition();
  const [error, setError] = useState('');
  const [createdEvent, setCreatedEvent] = useState<{ slug: string; title: string } | null>(null);

  // Community selection handler
  const handleSelectCommunity = (comm: CommunityOption) => {
    setSelectedSlug(comm.slug);
    setError('');
  };

  // Called when user adds community via the slide-over drawer
  const handleCommunityAdded = (newComm: CommunityOption) => {
    setCommunities((prev) => [newComm, ...prev.filter((c) => c.slug !== newComm.slug)]);
    setSelectedSlug(newComm.slug);
  };

  // Step 1: Validate form and trigger Email OTP
  const handleInitiateSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please provide an event title.');
      return;
    }
    if (!selectedSlug) {
      setError('Please select or list a community.');
      return;
    }
    if (!eventDate) {
      setError('Please set the date and time of your event.');
      return;
    }
    if (!organizerName.trim()) {
      setError('Please provide your name.');
      return;
    }
    if (!organizerEmail.trim() || !organizerEmail.includes('@')) {
      setError('Please provide a valid organizer email address.');
      return;
    }

    startSendingOtp(async () => {
      const res = await sendEventOtpAction({
        email: organizerEmail,
        eventTitle: title,
        organizerName,
      });

      if (res?.error) {
        setError(res.error);
      } else {
        if ((res as any)?.devOtp) {
          setDevOtp((res as any).devOtp);
        }
        setIsOtpModalOpen(true);
      }
    });
  };

  // Step 2: Resend OTP if needed
  const handleResendOtp = async () => {
    const res = await sendEventOtpAction({
      email: organizerEmail,
      eventTitle: title,
      organizerName,
    });
    if ((res as any)?.devOtp) {
      setDevOtp((res as any).devOtp);
    }
    return res;
  };

  // Step 3: Verify OTP and save Event
  const handleVerifyOtp = async (otpCode: string) => {
    const res = await verifyOtpAndCreateEventAction({
      email: organizerEmail,
      otp: otpCode,
      title,
      communitySlug: selectedSlug,
      eventDate,
      location,
      capacity: capacity ? parseInt(capacity, 10) : null,
      coverPhotoUrl,
      description,
      organizerName,
    });

    if (res?.error) {
      return { error: res.error };
    }

    if (res?.success) {
      setIsOtpModalOpen(false);
      setCreatedEvent({ slug: res.slug, title: res.eventTitle });
    }
  };

  // Success Confirmation Screen
  if (createdEvent) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="max-w-xl w-full bg-white rounded-3xl border border-gray-200/80 shadow-2xl p-8 sm:p-12 text-center"
        >
          {/* Success Check Icon */}
          <div className="w-20 h-20 rounded-full bg-amber-50 border border-amber-200/60 text-[#C49232] mx-auto flex items-center justify-center mb-6 shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          {/* Status Badge */}
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100/70 border border-amber-200 text-[#C49232] text-xs font-bold uppercase tracking-wider mb-4">
            <Clock className="w-3.5 h-3.5" /> Submitted for Approval
          </span>

          {/* Event Title */}
          <h1 className="text-3xl sm:text-4xl font-display font-bold uppercase tracking-tight text-gray-900 mb-3">
            {createdEvent.title}
          </h1>

          {/* Subtitle description */}
          <p className="text-sm text-gray-600 leading-relaxed mb-8 max-w-md mx-auto">
            Your event has been submitted and your email verified. To ensure high quality and protect our community, our team will review and publish it within 24 hours.
          </p>

          {/* What happens next box */}
          <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-amber-200/60 mb-8 text-left">
            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-amber-100/80 text-[#C49232] flex items-center justify-center shrink-0 mt-0.5">
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">
                  What happens next?
                </h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  You will receive an email at <strong className="text-gray-900 font-semibold">{organizerEmail}</strong> as soon as your event is approved and live for RSVPs.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/communities"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#1E1B18] text-white font-bold text-xs uppercase tracking-wider hover:bg-black transition-all shadow-md hover:shadow-lg"
            >
              Explore Communities
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gray-100 border border-gray-200 text-gray-700 font-bold text-xs uppercase tracking-wider hover:bg-gray-200 transition-all"
            >
              Return Home
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto">
      {/* Top back navigation */}
      <div className="mb-6">
        <Link
          href="/communities"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Communities
        </Link>
      </div>

      {/* Hero Header */}
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/60 text-[#C49232] text-xs font-bold tracking-wide uppercase mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Host with Young World
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold uppercase tracking-tight text-gray-900 mb-3">
          Create an Event
        </h1>
        <p className="text-sm sm:text-base text-gray-600 max-w-lg mx-auto">
          Gather your crew, host a session, or organize a meetup. Submit your event for review and bring your community together.
        </p>
      </div>

      {/* Main Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden p-6 sm:p-10"
      >
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs sm:text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleInitiateSubmission} className="space-y-8">
          {/* Section 1: Community Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#C49232]" />
                Select Your Community <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="text-xs font-bold text-[#C49232] hover:underline flex items-center gap-1"
              >
                + List your community
              </button>
            </div>

            <CommunitySelectDropdown
              communities={communities}
              selectedSlug={selectedSlug}
              onSelect={handleSelectCommunity}
              onOpenDrawer={() => setIsDrawerOpen(true)}
            />
            <p className="text-[11px] text-gray-400">
              The community hosting this event. If yours isn't listed yet, click "+ List your community".
            </p>
          </div>

          <hr className="border-gray-100" />

          {/* Section 2: Event Details */}
          <div className="space-y-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Event Details
            </h2>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Event Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Nairobi Sunset Skate Session or Saturday Morning 5K"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
              />
            </div>

            {/* Date and Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" /> Date & Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" /> Location / Venue
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Uhuru Park, Nairobi or Online"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                />
              </div>
            </div>

            {/* Capacity & Cover Photo URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-gray-400" /> Capacity (Leave blank for unlimited)
                </label>
                <input
                  type="number"
                  min="1"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-gray-400" /> Cover Photo URL (Optional)
                </label>
                <input
                  type="url"
                  value={coverPhotoUrl}
                  onChange={(e) => setCoverPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-gray-400" /> Event Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What should attendees expect? What should they bring?"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232] resize-none"
              />
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Section 3: Organizer Contact & Email OTP Verification */}
          <div className="space-y-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#C49232]" />
                Organizer Verification <span className="text-red-500">*</span>
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                We will send an email OTP to verify your email before submitting the event for admin approval.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-gray-400" /> Your Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  placeholder="e.g. Maya Lin"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-gray-400" /> Your Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={organizerEmail}
                  onChange={(e) => setOrganizerEmail(e.target.value)}
                  placeholder="organizer@community.com"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSendingOtp}
              className="w-full py-4 px-6 bg-[#C49232] hover:bg-[#b0832d] text-white font-bold rounded-2xl text-sm uppercase tracking-wider transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSendingOtp ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Sending Verification Code...
                </>
              ) : (
                <>
                  Verify Email & Submit Event <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-gray-400 mt-3">
              By submitting, you confirm this event aligns with Young World's community values. Events are reviewed prior to publication.
            </p>
          </div>
        </form>
      </motion.div>

      {/* Slide-over Drawer for Quick Community Listing */}
      <QuickCommunityDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onCommunityAdded={handleCommunityAdded}
        defaultEmail={organizerEmail}
      />

      {/* 6-Digit Email OTP Verification Modal */}
      <EventOtpModal
        isOpen={isOtpModalOpen}
        email={organizerEmail}
        devOtp={devOtp}
        onClose={() => setIsOtpModalOpen(false)}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
      />
    </div>
  );
}

