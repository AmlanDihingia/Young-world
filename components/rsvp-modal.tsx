'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, Loader2, Ticket, Copy, Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';

type Props = {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventLocation?: string | null;
  eventSlug: string;
  spotsLeft?: number | null; // null = unlimited
  buttonClassName?: string;
};

export default function RsvpModal({
  eventId,
  eventTitle,
  eventDate,
  eventLocation,
  eventSlug,
  spotsLeft,
  buttonClassName,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  type SuccessState = {
    passCode: string;
    eventSlug: string;
    alreadyRegistered?: boolean;
  } | null;
  const [successState, setSuccessState] = useState<SuccessState>(null);

  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, eventId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit RSVP');
      }

      setSuccessState({
        passCode: data.passCode,
        eventSlug: data.eventSlug,
        alreadyRegistered: data.alreadyRegistered,
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      setSuccessState(null);
      setErrorMessage('');
      setFormData({ name: '', email: '', phone: '' });
    }, 300);
  };

  const copyPassCode = async () => {
    if (!successState) return;
    await navigator.clipboard.writeText(successState.passCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isFull = spotsLeft !== null && spotsLeft !== undefined && spotsLeft <= 0;

  return (
    <>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        disabled={isFull}
        className={
          buttonClassName ||
          "w-full bg-[#C49232] hover:bg-[#b0832d] text-white font-bold py-3.5 px-6 rounded-full transition-all shadow-sm hover:shadow-md cursor-pointer flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        }
      >
        <Ticket className="w-4 h-4 shrink-0" />
        <span>{isFull ? 'Fully Booked' : 'RSVP Now'}</span>
      </button>

      {isOpen && mounted && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-hidden animate-in fade-in duration-200"
          onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh] my-auto animate-in zoom-in-95 duration-200">

            {/* Modal Header */}
            <div className="bg-[#1E1B18] text-white p-5 sm:p-6 relative shrink-0">
              <button
                type="button"
                onClick={handleClose}
                className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="inline-block bg-[#C49232]/20 text-[#C49232] text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2">
                Event RSVP
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug pr-8">
                {eventTitle}
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 mt-1.5 flex items-center gap-2">
                <span>{new Date(eventDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                {eventLocation && <><span>·</span><span>📍 {eventLocation}</span></>}
              </p>
              {spotsLeft !== null && spotsLeft !== undefined && spotsLeft > 0 && (
                <p className="mt-2 text-[11px] font-semibold text-amber-400">
                  ⚡ Only {spotsLeft} spot{spotsLeft !== 1 ? 's' : ''} left
                </p>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {successState ? (
                /* ── Success State ── */
                <div className="text-center py-4 space-y-5">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>

                  {successState.alreadyRegistered ? (
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Already Registered!</h3>
                      <p className="text-gray-500 text-sm mt-1">Here's your existing pass code.</p>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">You're In! 🎉</h3>
                      <p className="text-gray-500 text-sm mt-1">
                        A confirmation email is on its way to <span className="font-semibold text-gray-700">{formData.email || 'your inbox'}</span>.
                      </p>
                    </div>
                  )}

                  {/* Pass Code Display */}
                  <div className="bg-[#1E1B18] rounded-2xl p-5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#C49232] mb-3">Your Pass Code</p>
                    <div className="flex items-center justify-center gap-3">
                      <span className="font-mono text-3xl font-black text-white tracking-[0.2em]">
                        {successState.passCode}
                      </span>
                      <button
                        onClick={copyPassCode}
                        className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
                        title="Copy pass code"
                      >
                        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-gray-500 text-xs mt-3">Show this at the door or use your QR code.</p>
                  </div>

                  {/* View Pass CTA */}
                  <Link
                    href={`/event/${successState.eventSlug}/pass?code=${successState.passCode}`}
                    onClick={handleClose}
                    className="w-full bg-[#C49232] text-white font-bold py-3.5 px-6 rounded-full transition-all hover:bg-[#b0832d] flex items-center justify-center gap-2 text-sm"
                  >
                    View My Pass & QR Code
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                /* ── RSVP Form ── */
                <form onSubmit={handleSubmit} className="space-y-4">
                  <p className="text-sm text-gray-500 mb-1">
                    Fill in your details to secure your spot. You'll receive a pass code and QR code by email.
                  </p>

                  {errorMessage && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">
                      {errorMessage}
                    </div>
                  )}

                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#C49232] focus:bg-white transition-all"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#C49232] focus:bg-white transition-all"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      placeholder="+1 234 567 8900"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#C49232] focus:bg-white transition-all"
                    />
                  </div>

                  {/* Submit */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#C49232] hover:bg-[#b0832d] disabled:opacity-50 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 text-sm cursor-pointer"
                    >
                      {isSubmitting ? (
                        <><Loader2 className="w-4 h-4 animate-spin" />Securing your spot...</>
                      ) : (
                        <><Ticket className="w-4 h-4" />Confirm RSVP</>
                      )}
                    </button>
                  </div>

                  <p className="text-[11px] text-center text-gray-400">
                    By RSVPing, you agree to receive event communications.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
