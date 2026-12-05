import { Loader2, Shield } from 'lucide-react';

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-24">
      {/* Top Navbar Skeleton */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <div className="w-28 h-8 bg-slate-200/80 rounded-lg animate-pulse" />
              <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />
              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Shield className="w-4 h-4 text-[#C49232]" />
                Executive Console
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-[#C49232] text-xs font-semibold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Loading console...</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Skeleton */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse">
        {/* Title Row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2.5">
            <div className="h-8 w-64 bg-slate-200 rounded-lg" />
            <div className="h-4 w-80 max-w-full bg-slate-200/70 rounded-md" />
          </div>
          <div className="h-10 w-36 bg-slate-200 rounded-lg" />
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-24 bg-slate-200 rounded" />
                <div className="w-9 h-9 rounded-xl bg-slate-100" />
              </div>
              <div className="h-8 w-16 bg-slate-200 rounded-md" />
              <div className="h-3 w-28 bg-slate-100 rounded" />
            </div>
          ))}
        </div>

        {/* Table Skeleton */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row gap-3 justify-between">
            <div className="h-10 w-full sm:w-80 bg-slate-100 rounded-xl" />
            <div className="flex gap-2">
              <div className="h-10 w-24 bg-slate-100 rounded-xl" />
              <div className="h-10 w-24 bg-slate-100 rounded-xl" />
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-44 bg-slate-200 rounded" />
                    <div className="h-3 w-32 bg-slate-100 rounded" />
                  </div>
                </div>
                <div className="hidden md:block h-4 w-28 bg-slate-100 rounded" />
                <div className="hidden sm:block h-6 w-20 bg-slate-100 rounded-full" />
                <div className="h-8 w-24 bg-slate-100 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
