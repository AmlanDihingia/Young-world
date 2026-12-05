'use client';

import { useState } from 'react';
import { resolveImageUrl } from '@/utils/images';

type Props = {
  name: string;
  defaultValue?: string;
  previewWidth?: number;
  isAvatar?: boolean;
};

export default function AdminImageUrlInput({
  name,
  defaultValue = '',
  previewWidth = 1000,
  isAvatar = false,
}: Props) {
  const [value, setValue] = useState(defaultValue);
  const [loadFailed, setLoadFailed] = useState(false);

  const resolvedUrl = resolveImageUrl(value, previewWidth);

  return (
    <div className="space-y-2.5">
      <input
        name={name}
        type="url"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setLoadFailed(false);
        }}
        placeholder="https://drive.google.com/file/d/... or https://..."
        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
      />

      {resolvedUrl && (
        <div className="flex items-center gap-3 pt-1">
          {!loadFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedUrl}
              alt="Preview"
              referrerPolicy="no-referrer"
              onError={() => setLoadFailed(true)}
              className={
                isAvatar
                  ? 'w-14 h-14 rounded-full object-cover border border-slate-200 bg-white shrink-0'
                  : 'w-28 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0'
              }
            />
          ) : (
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Preview failed to load. If this is a Google Drive link, make sure file sharing is set to{' '}
              <strong>&ldquo;Anyone with the link&rdquo;</strong>.
            </div>
          )}
          {!loadFailed && value.includes('drive.google.com') && (
            <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-2.5 py-1">
              Google Drive link detected — will auto-convert on save
            </span>
          )}
        </div>
      )}
    </div>
  );
}
