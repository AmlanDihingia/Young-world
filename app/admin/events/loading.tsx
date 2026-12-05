import Link from 'next/link';
import { ChevronLeft, Loader2, Shield } from 'lucide-react';

export default function AdminEventsLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-20">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/admin"
                className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 transition-colors text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                Admin
              </Link>
              <div className="h-4 w-[1px] bg-slate-300" />
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <Shield className="w-4 h-4 text-[#C49232]" />
                Event Management
              </div>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-[#C49232] text-xs font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading events...</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="h-6 w-44 bg-slate-200 rounded" />
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3.5 w-28 bg-slate-200 rounded" />
                <div className="h-10 w-full bg-slate-100 rounded-lg" />
              </div>
            ))}
            <div className="h-10 w-36 bg-amber-200/70 rounded-lg ml-auto" />
          </div>

          <div className="lg:col-span-3 space-y-4">
            <div className="h-6 w-40 bg-slate-200 rounded" />
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-56 bg-slate-200 rounded" />
                  <div className="h-3.5 w-72 max-w-full bg-slate-100 rounded" />
                </div>
                <div className="h-9 w-20 bg-slate-100 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
