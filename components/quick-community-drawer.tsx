'use client';

import { useState, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Loader2, MapPin, Globe, Instagram, Mail, CheckCircle2 } from 'lucide-react';
import { quickRegisterCommunityAction } from '@/app/events/create/actions';

interface CommunityItem {
  name: string;
  slug: string;
  city?: string;
  country?: string;
  category?: string;
}

interface QuickCommunityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCommunityAdded: (community: CommunityItem) => void;
  defaultEmail?: string;
}

export default function QuickCommunityDrawer({
  isOpen,
  onClose,
  onCommunityAdded,
  defaultEmail = '',
}: QuickCommunityDrawerProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await quickRegisterCommunityAction(formData);
      if (res?.error) {
        setError(res.error);
      } else if (res?.community) {
        setIsSuccess(true);
        setTimeout(() => {
          onCommunityAdded(res.community);
          setIsSuccess(false);
          onClose();
        }, 1200);
      }
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="w-screen max-w-md bg-white shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-amber-50/50 to-white">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#C49232]/10 flex items-center justify-center text-[#C49232]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 leading-tight">List Your Community</h2>
                    <p className="text-xs text-gray-500">Quickly add it to host this event</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Body */}
              <div className="flex-1 overflow-y-auto p-6">
                {isSuccess ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4"
                    >
                      <CheckCircle2 className="w-9 h-9" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">Community Added!</h3>
                    <p className="text-sm text-gray-600">Selecting it in your event form now...</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                      <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-600 rounded-lg">
                        {error}
                      </div>
                    )}

                    {/* Community Name */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                        Community Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="community_name"
                        required
                        placeholder="e.g. Lagos Run Club, Nairobi Skaters"
                        className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                      />
                    </div>

                    {/* City & Country */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" /> City <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="city"
                          required
                          placeholder="e.g. Nairobi"
                          className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1">
                          <Globe className="w-3.5 h-3.5 text-gray-400" /> Country <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="country"
                          required
                          placeholder="e.g. Kenya"
                          className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                        />
                      </div>
                    </div>

                    {/* Category */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                        Category / Interest
                      </label>
                      <input
                        type="text"
                        name="category"
                        placeholder="e.g. Running, Skate, Dance, Music, Tech, Art"
                        className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                      />
                    </div>

                    {/* Instagram or Social */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1">
                        <Instagram className="w-3.5 h-3.5 text-gray-400" /> Instagram or Link
                      </label>
                      <input
                        type="text"
                        name="instagram"
                        placeholder="e.g. https://instagram.com/mycommunity or @handle"
                        className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                      />
                    </div>

                    {/* Contact Email */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-gray-400" /> Contact Email
                      </label>
                      <input
                        type="email"
                        name="contact_email"
                        defaultValue={defaultEmail}
                        placeholder="organizer@community.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Your draft event details are saved while you list your community.
                      </p>
                    </div>

                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={isPending}
                        className="w-full py-3 px-4 bg-[#1E1B18] hover:bg-black text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" /> Listing Community...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-[#C49232]" /> Save & Select Community
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

