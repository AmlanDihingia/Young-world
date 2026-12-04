'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Loader2, Ticket, MessageCircle, ExternalLink } from 'lucide-react';

const GULU_WHATSAPP_NUMBER = '256762718065';
const STORAGE_KEY = 'gulu_unleashed_rsvp_v1';

const ROLES = [
  'A skater',
  'A spectator',
  'A volunteer',
  'A supporter / sponsor',
] as const;

type Props = {
  eventId?: string | null;
  eventSlug?: string | null;
  spotsLeft?: number | null;
  headingClassName: string;
};

type SavedConfirmation = {
  name: string;
  role: string;
  partySize: number;
  passCode?: string;
  eventSlug?: string;
  alreadyRegistered?: boolean;
};

function buildWhatsAppUrl(data: {
  name: string;
  role: string;
  partySize: number;
  passCode?: string;
}) {
  const cleanName = data.name.trim();
  const msg =
    'Hi Gulu Skateboard Community! ' +
    (cleanName ? `${cleanName} here — ` : '') +
    "I'd like to RSVP for the Unleashed Skate Contest on Dec 19. " +
    `Coming as: ${data.role}. Group size: ${data.partySize}.` +
    (data.passCode ? ` Young World Pass: ${data.passCode}.` : '') +
    ' 🛹';

  return `https://wa.me/${GULU_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

export default function GuluRsvpCard({
  eventId,
  eventSlug,
  spotsLeft,
  headingClassName,
}: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<string>(ROLES[0]);
  const [partySize, setPartySize] = useState<number>(1);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmation, setConfirmation] = useState<SavedConfirmation | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedConfirmation;
        if (parsed && parsed.name) {
          setConfirmation(parsed);
        }
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  const isFull =
    spotsLeft !== null && spotsLeft !== undefined && spotsLeft <= 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isFull || isSubmitting) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const safePartySize = Math.max(1, Number.isFinite(partySize) ? partySize : 1);

    if (!cleanName) {
      setErrorMessage('Please enter your name.');
      return;
    }

    // If the Unleashed event exists in Supabase, persist RSVP to Young World DB first
    if (eventId) {
      if (!cleanEmail || !cleanPhone) {
        setErrorMessage('Please enter both your email and phone/WhatsApp number.');
        return;
      }

      setIsSubmitting(true);
      setErrorMessage('');

      try {
        const res = await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventId,
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            role,
            partySize: safePartySize,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not save your RSVP.');
        }

        const saved: SavedConfirmation = {
          name: cleanName,
          role,
          partySize: safePartySize,
          passCode: data.passCode,
          eventSlug: data.eventSlug || eventSlug || undefined,
          alreadyRegistered: Boolean(data.alreadyRegistered),
        };
        setConfirmation(saved);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        } catch {
          // ignore localStorage errors
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Something went wrong. Please try again.';
        setErrorMessage(message);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Fallback if event row isn't published in Supabase yet
    const fallbackSaved: SavedConfirmation = {
      name: cleanName,
      role,
      partySize: safePartySize,
    };
    setConfirmation(fallbackSaved);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fallbackSaved));
    } catch {
      // ignore localStorage errors
    }
  };

  const resetForAnother = () => {
    setConfirmation(null);
    setErrorMessage('');
    setName('');
    setEmail('');
    setPhone('');
    setRole(ROLES[0]);
    setPartySize(1);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const waHref = confirmation ? buildWhatsAppUrl(confirmation) : '#';

  return (
    <div className="bg-[#1b1819] border border-[#342f30] rounded-[18px] p-6 sm:p-8 max-w-[580px]">
      <div className="font-extrabold uppercase tracking-[0.16em] text-xs text-[#F5333F] mb-3.5">
        RSVP
      </div>
      <h2
        className={`${headingClassName} text-[clamp(28px,5vw,42px)] leading-[0.98] tracking-[0.01em] uppercase text-[#F4F1ED] mb-1.5`}
      >
        Count me in
      </h2>
      <p className="text-[#A8A19E] text-sm sm:text-[15px] mb-5">
        Save your Young World event pass for Dec 19 and send your RSVP straight to the Gulu crew on WhatsApp.
      </p>

      {confirmation ? (
        <div className="space-y-4">
          <div className="bg-[#F6A51E]/10 border border-[#F6A51E] rounded-xl p-4 sm:p-5 text-[#ffe6bd]">
            <div className="font-bold text-base text-[#F4F1ED] mb-1">
              {confirmation.alreadyRegistered
                ? `🤙 Welcome back, ${confirmation.name}! You're already on the list.`
                : `🤙 You're on the list, ${confirmation.name}!`}
            </div>
            <p className="text-xs sm:text-sm text-[#ffe6bd]/90">
              See you at Koro Rom on Dec 19 · Coming as {confirmation.role} ({confirmation.partySize}{' '}
              {confirmation.partySize === 1 ? 'person' : 'people'}).
            </p>

            {confirmation.passCode && (
              <div className="mt-4 pt-4 border-t border-[#F6A51E]/30 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#F6A51E]">
                    Young World Pass Code
                  </span>
                  <span className="font-mono text-xl font-extrabold tracking-widest text-white">
                    {confirmation.passCode}
                  </span>
                </div>
                {confirmation.eventSlug && (
                  <Link
                    href={`/event/${confirmation.eventSlug}/pass?code=${confirmation.passCode}`}
                    className="inline-flex items-center gap-1.5 bg-[#262223] hover:bg-[#342f30] border border-[#4a4445] text-[#F4F1ED] text-xs font-bold px-3.5 py-2 rounded-lg transition-colors"
                  >
                    <Ticket className="w-3.5 h-3.5 text-[#F6A51E]" />
                    View QR Pass
                    <ExternalLink className="w-3 h-3 opacity-75" />
                  </Link>
                )}
              </div>
            )}
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1fb959] text-[#07340f] font-bold text-base py-3.5 px-6 rounded-[10px] transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Send RSVP on WhatsApp →
          </a>

          <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#A8A19E]">
            <span>
              Gulu Skateboard Community · <b className="text-[#F4F1ED]">+256 762 718 065</b>
            </span>
            <button
              type="button"
              onClick={resetForAnother}
              className="text-[#F6A51E] hover:underline font-semibold cursor-pointer"
            >
              Register someone else
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {errorMessage && (
            <div className="bg-[#F5333F]/15 border border-[#F5333F] text-[#ffd7da] text-xs sm:text-sm font-medium px-3.5 py-2.5 rounded-[10px]">
              {errorMessage}
            </div>
          )}

          <div>
            <label htmlFor="gulu-nm" className="block font-bold text-[13.5px] text-[#F4F1ED] mb-1.5">
              Your name
            </label>
            <input
              id="gulu-nm"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alfred"
              autoComplete="name"
              className="w-full bg-[#262223] border border-[#342f30] focus:border-[#F6A51E] focus:outline-none rounded-[10px] px-3.5 py-3 text-[#F4F1ED] placeholder:text-[#A8A19E]/60 text-[15px]"
            />
          </div>

          {eventId && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="gulu-email" className="block font-bold text-[13.5px] text-[#F4F1ED] mb-1.5">
                  Email (for your pass)
                </label>
                <input
                  id="gulu-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full bg-[#262223] border border-[#342f30] focus:border-[#F6A51E] focus:outline-none rounded-[10px] px-3.5 py-3 text-[#F4F1ED] placeholder:text-[#A8A19E]/60 text-[15px]"
                />
              </div>
              <div>
                <label htmlFor="gulu-phone" className="block font-bold text-[13.5px] text-[#F4F1ED] mb-1.5">
                  WhatsApp / Phone
                </label>
                <input
                  id="gulu-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+256 7XX XXX XXX"
                  autoComplete="tel"
                  className="w-full bg-[#262223] border border-[#342f30] focus:border-[#F6A51E] focus:outline-none rounded-[10px] px-3.5 py-3 text-[#F4F1ED] placeholder:text-[#A8A19E]/60 text-[15px]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="gulu-role" className="block font-bold text-[13.5px] text-[#F4F1ED] mb-1.5">
                I&apos;m coming as
              </label>
              <select
                id="gulu-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-[#262223] border border-[#342f30] focus:border-[#F6A51E] focus:outline-none rounded-[10px] px-3.5 py-3 text-[#F4F1ED] text-[15px]"
              >
                {ROLES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="gulu-ppl" className="block font-bold text-[13.5px] text-[#F4F1ED] mb-1.5">
                How many of you?
              </label>
              <input
                id="gulu-ppl"
                type="number"
                min={1}
                max={50}
                inputMode="numeric"
                value={partySize}
                onChange={(e) => setPartySize(Math.max(1, parseInt(e.target.value || '1', 10) || 1))}
                className="w-full bg-[#262223] border border-[#342f30] focus:border-[#F6A51E] focus:outline-none rounded-[10px] px-3.5 py-3 text-[#F4F1ED] text-[15px]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isFull}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#F5333F] hover:bg-[#d82430] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-base py-3.5 px-6 rounded-[10px] transition-colors cursor-pointer mt-1"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving RSVP...
              </>
            ) : isFull ? (
              'Event Full'
            ) : eventId ? (
              'Save Pass & RSVP via WhatsApp'
            ) : (
              'Confirm RSVP on WhatsApp'
            )}
          </button>

          <p className="text-[12.5px] text-[#A8A19E] text-center pt-1">
            Goes to Young World &amp; the Gulu Skateboard Community team ·{' '}
            <b className="text-[#F4F1ED]">+256 762 718 065</b>
          </p>
        </form>
      )}
    </div>
  );
}
