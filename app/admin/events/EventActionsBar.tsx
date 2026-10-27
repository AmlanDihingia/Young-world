'use client';

import { useTransition, useState } from 'react';
import { Eye, EyeOff, Trash2, Loader2 } from 'lucide-react';
import { togglePublishEvent, deleteEvent } from './actions';

type Props = {
  eventId: string;
  isPublished: boolean;
  onTogglePublish: null; // reserved for future use
  onDelete: null;
};

export default function EventActionsBar({ eventId, isPublished }: Props) {
  const [isPendingPublish, startPublishTransition] = useTransition();
  const [isPendingDelete, startDeleteTransition] = useTransition();
  const [currentPublished, setCurrentPublished] = useState(isPublished);
  const [deleted, setDeleted] = useState(false);

  if (deleted) return null;

  const handleToggle = () => {
    startPublishTransition(async () => {
      const res = await togglePublishEvent(eventId, !currentPublished);
      if (!res?.error) setCurrentPublished(!currentPublished);
    });
  };

  const handleDelete = () => {
    if (!confirm('Delete this event and ALL its RSVPs? This cannot be undone.')) return;
    startDeleteTransition(async () => {
      const res = await deleteEvent(eventId);
      if (!res?.error) setDeleted(true);
    });
  };

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={handleToggle}
        disabled={isPendingPublish}
        title={currentPublished ? 'Unpublish (make draft)' : 'Publish'}
        className={`p-2 rounded-lg transition-colors ${
          currentPublished
            ? 'text-emerald-600 hover:bg-emerald-50'
            : 'text-amber-500 hover:bg-amber-50'
        } disabled:opacity-50`}
      >
        {isPendingPublish ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : currentPublished ? (
          <Eye className="w-4 h-4" />
        ) : (
          <EyeOff className="w-4 h-4" />
        )}
      </button>

      <button
        onClick={handleDelete}
        disabled={isPendingDelete}
        title="Delete event"
        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
      >
        {isPendingDelete ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Trash2 className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
