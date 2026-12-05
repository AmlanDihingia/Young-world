'use client';

import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, MapPin, Calendar, Download, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

type Props = {
  passCode: string;
  name: string;
  email: string;
  eventTitle: string;
  eventDate: string;
  eventLocation?: string | null;
  eventSlug: string;
  checkedIn: boolean;
};

export default function PassCard({
  passCode,
  name,
  email,
  eventTitle,
  eventDate,
  eventLocation,
  eventSlug,
  checkedIn,
}: Props) {
  const passUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/event/${eventSlug}/pass?code=${passCode}`
      : `https://www.youngworld.live/event/${eventSlug}/pass?code=${passCode}`;

  const dateObj = new Date(eventDate);
  const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
  const monthDay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const year = dateObj.getFullYear();
  const time = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="w-full max-w-[380px] mx-auto flex flex-col items-center gap-5">

      {/* ── TICKET CARD ── */}
      <div className="w-full rounded-3xl overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.6)] border border-white/5">

        {/* ── Top Half: Dark event info ── */}
        <div
          className="relative px-7 pt-7 pb-10 overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #1a1208 0%, #2C1A14 60%, #1E1B18 100%)' }}
        >
          {/* Decorative circles */}
          <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-[#C49232]/10 blur-2xl pointer-events-none" />
          <div className="absolute top-12 -left-6 w-24 h-24 rounded-full bg-[#C49232]/5 blur-xl pointer-events-none" />

          {/* Badge row */}
          <div className="flex items-center justify-between mb-5">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#C49232]">
              Young World · Event Pass
            </span>
            {checkedIn && (
              <span className="flex items-center gap-1 bg-emerald-400/15 border border-emerald-400/30 text-emerald-400 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                Checked In
              </span>
            )}
          </div>

          {/* Event title */}
          <h1 className="text-white text-[26px] font-black leading-tight tracking-tight mb-5 pr-4">
            {eventTitle}
          </h1>

          {/* Date + Location grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 rounded-xl px-3.5 py-3 border border-white/5">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#C49232]/80 mb-1.5">Date</p>
              <p className="text-white text-sm font-bold leading-tight">{monthDay}, {year}</p>
              <p className="text-gray-400 text-xs mt-0.5">{dayName}</p>
            </div>
            <div className="bg-white/5 rounded-xl px-3.5 py-3 border border-white/5">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#C49232]/80 mb-1.5">Time</p>
              <p className="text-white text-sm font-bold leading-tight">{time}</p>
              <p className="text-gray-400 text-xs mt-0.5">Local time</p>
            </div>
            {eventLocation && (
              <div className="col-span-2 bg-white/5 rounded-xl px-3.5 py-3 border border-white/5 flex items-center gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#C49232] shrink-0" />
                <p className="text-white text-sm font-semibold truncate">{eventLocation}</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Tear Strip ── */}
        <div className="relative flex items-center bg-[#181411]">
          {/* Left notch */}
          <div className="absolute -left-4 w-8 h-8 rounded-full bg-[#0F0D0B] border border-white/5 z-10" />
          {/* Right notch */}
          <div className="absolute -right-4 w-8 h-8 rounded-full bg-[#0F0D0B] border border-white/5 z-10" />
          {/* Dashes */}
          <div className="flex-1 mx-8 border-t-2 border-dashed border-white/10" />
        </div>

        {/* ── Bottom Half: White QR section ── */}
        <div className="bg-white px-7 pt-6 pb-7 flex flex-col items-center gap-4">

          {/* QR Code */}
          <div className="p-3 rounded-2xl border-2 border-gray-100 bg-white shadow-inner">
            <QRCodeSVG
              value={passUrl}
              size={168}
              fgColor="#1E1B18"
              bgColor="#FFFFFF"
              level="M"
              imageSettings={{
                src: '/icon.png',
                height: 30,
                width: 30,
                excavate: true,
              }}
            />
          </div>

          {/* Scan label */}
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
            Scan at the door
          </p>

          {/* Divider */}
          <div className="w-full h-px bg-gray-100" />

          {/* Pass Code */}
          <div className="text-center">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-1.5">Pass Code</p>
            <p className="font-mono text-[28px] font-black text-[#1E1B18] tracking-[0.12em] leading-none">
              {passCode}
            </p>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-gray-100" />

          {/* Attendee info */}
          <div className="w-full text-center">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-1.5">Registered To</p>
            <p className="font-bold text-gray-900 text-base leading-tight">{name}</p>
            <p className="text-gray-400 text-xs mt-0.5 truncate">{email}</p>
          </div>
        </div>
      </div>

      {/* ── Actions ── */}
      <div className="w-full space-y-3">
        <button
          onClick={() => window.print()}
          className="w-full flex items-center justify-center gap-2.5 bg-[#C49232] hover:bg-[#b0832d] text-white font-bold py-3.5 rounded-2xl transition-colors text-sm shadow-lg shadow-[#C49232]/20"
        >
          <Download className="w-4 h-4" />
          Save / Print Pass
        </button>
        <Link
          href="/"
          className="w-full flex items-center justify-center gap-2 text-gray-500 hover:text-gray-300 transition-colors text-sm py-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Young World
        </Link>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body { background: white !important; }
          a, button { display: none !important; }
          main { padding-top: 0 !important; background: white !important; }
        }
      `}</style>
    </div>
  );
}
