'use client';

import { useState, useTransition } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { createEvent } from './actions';

const FIELD_CLASS =
  'w-full px-3 py-2.5 text-sm bg-gray-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C49232] focus:bg-white transition-all';
const LABEL_CLASS = 'block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5';

export default function CreateEventForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isPublished, setIsPublished] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set('is_published', isPublished ? 'true' : 'false');

    startTransition(async () => {
      const result = await createEvent(formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess('Event created successfully!');
        form.reset();
        setIsPublished(false);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">{error}</div>
      )}
      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg">{success}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Title */}
        <div className="sm:col-span-2">
          <label className={LABEL_CLASS}>Event Title <span className="text-red-400">*</span></label>
          <input type="text" name="title" required placeholder="e.g. Wave The White Nairobi" className={FIELD_CLASS} />
        </div>

        {/* Community Slug */}
        <div>
          <label className={LABEL_CLASS}>Community Slug <span className="text-red-400">*</span></label>
          <input
            type="text"
            name="community_slug"
            required
            placeholder="e.g. girlskatenairobi"
            className={FIELD_CLASS}
          />
          <p className="text-[11px] text-slate-400 mt-1">Must match the community URL slug</p>
        </div>

        {/* Event Date */}
        <div>
          <label className={LABEL_CLASS}>Date & Time <span className="text-red-400">*</span></label>
          <input type="datetime-local" name="event_date" required className={FIELD_CLASS} />
        </div>

        {/* Location */}
        <div>
          <label className={LABEL_CLASS}>Location</label>
          <input type="text" name="location" placeholder="e.g. Uhuru Park, Nairobi" className={FIELD_CLASS} />
        </div>

        {/* Capacity */}
        <div>
          <label className={LABEL_CLASS}>Capacity (leave blank for unlimited)</label>
          <input type="number" name="capacity" min="1" placeholder="e.g. 200" className={FIELD_CLASS} />
        </div>

        {/* Cover Photo URL */}
        <div className="sm:col-span-2">
          <label className={LABEL_CLASS}>Cover Photo URL</label>
          <input type="url" name="cover_photo_url" placeholder="https://..." className={FIELD_CLASS} />
        </div>

        {/* Description */}
        <div className="sm:col-span-2">
          <label className={LABEL_CLASS}>Description</label>
          <textarea
            name="description"
            rows={3}
            placeholder="Tell attendees what this event is about..."
            className={`${FIELD_CLASS} resize-none`}
          />
        </div>
      </div>

      {/* Publish toggle + Submit */}
      <div className="flex items-center justify-between pt-1 gap-4">
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <div
            onClick={() => setIsPublished(!isPublished)}
            className={`relative w-10 h-6 rounded-full transition-colors ${
              isPublished ? 'bg-emerald-500' : 'bg-slate-200'
            }`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${
              isPublished ? 'left-5' : 'left-1'
            }`} />
          </div>
          <span className="text-sm font-medium text-slate-700">
            {isPublished ? 'Publish immediately' : 'Save as draft'}
          </span>
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 bg-[#C49232] hover:bg-[#b0832d] disabled:opacity-50 text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors"
        >
          {isPending ? (
            <><Loader2 className="w-4 h-4 animate-spin" />Creating...</>
          ) : (
            <><Plus className="w-4 h-4" />Create Event</>
          )}
        </button>
      </div>
    </form>
  );
}
