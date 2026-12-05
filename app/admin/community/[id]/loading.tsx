import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function EditCommunityLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-20">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            href="/admin"
            className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Admin Dashboard
          </Link>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C49232] bg-amber-50 border border-amber-200/80 px-3 py-1 rounded-full">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Loading community...</span>
          </div>
        </div>
      </nav>

      <main className="max-w-[800px] mx-auto px-4 sm:px-6 py-12 animate-pulse">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
          <div className="space-y-2">
            <div className="h-7 w-56 bg-slate-200 rounded-lg" />
            <div className="h-4 w-80 max-w-full bg-slate-100 rounded" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <div className="h-4 w-28 bg-slate-200 rounded" />
                <div className="h-11 w-full bg-slate-100 rounded-lg" />
              </div>
            ))}
          </div>

          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-2">
              <div className="h-4 w-36 bg-slate-200 rounded" />
              <div className="h-11 w-full bg-slate-100 rounded-lg" />
            </div>
          ))}

          <div className="space-y-2">
            <div className="h-4 w-40 bg-slate-200 rounded" />
            <div className="h-28 w-full bg-slate-100 rounded-lg" />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <div className="h-10 w-20 bg-slate-100 rounded-lg" />
            <div className="h-10 w-32 bg-blue-200 rounded-lg" />
          </div>
        </div>
      </main>
    </div>
  );
}
