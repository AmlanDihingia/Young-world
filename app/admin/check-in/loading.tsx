import Link from 'next/link';
import { ChevronLeft, Loader2, QrCode } from 'lucide-react';

export default function CheckInLoading() {
  return (
    <div className="min-h-screen bg-[#1E1B18] text-white font-sans pb-20">
      <nav className="bg-[#2C1A14] border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/admin/events"
                className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                Events
              </Link>
              <div className="h-4 w-[1px] bg-white/20" />
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <QrCode className="w-4 h-4 text-[#C49232]" />
                Door Check-In
              </div>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-[#C49232] font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading scanner...</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-pulse space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="h-5 w-44 bg-white/10 rounded" />
          <div className="h-11 w-full bg-white/10 rounded-xl" />
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 h-64 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#C49232] animate-spin" />
          <div className="h-3.5 w-40 bg-white/10 rounded" />
        </div>
      </main>
    </div>
  );
}
