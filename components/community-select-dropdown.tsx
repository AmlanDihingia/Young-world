'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, PlusCircle, Check, Users, MapPin } from 'lucide-react';
import flagsData from '@/utils/flags.json';

const countryFlags: Record<string, string> = {};
for (const [key, value] of Object.entries(flagsData)) {
  countryFlags[key.trim().toLowerCase()] = value as string;
}
countryFlags['bénin'] = '🇧🇯';
countryFlags['nuevo león méxico'] = '🇲🇽';

export interface CommunityOption {
  name: string;
  slug: string;
  city?: string;
  country?: string;
  category?: string;
}

interface CommunitySelectDropdownProps {
  communities: CommunityOption[];
  selectedSlug: string;
  onSelect: (community: CommunityOption) => void;
  onOpenDrawer: () => void;
}

export default function CommunitySelectDropdown({
  communities,
  selectedSlug,
  onSelect,
  onOpenDrawer,
}: CommunitySelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedCommunity = communities.find((c) => c.slug === selectedSlug);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = communities.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.city && c.city.toLowerCase().includes(q)) ||
      (c.country && c.country.toLowerCase().includes(q)) ||
      (c.category && c.category.toLowerCase().includes(q))
    );
  });

  const getFlag = (country?: string) => {
    if (!country) return '🌐';
    return countryFlags[country.trim().toLowerCase()] || '📍';
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Selected Box / Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-xl text-left flex items-center justify-between transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C49232]"
      >
        <div className="flex items-center gap-2.5 truncate">
          {selectedCommunity ? (
            <>
              <span className="text-lg leading-none">{getFlag(selectedCommunity.country)}</span>
              <div className="truncate">
                <span className="text-sm font-semibold text-gray-900">{selectedCommunity.name}</span>
                {(selectedCommunity.city || selectedCommunity.country) && (
                  <span className="text-xs text-gray-500 ml-2">
                    {[selectedCommunity.city, selectedCommunity.country].filter(Boolean).join(', ')}
                  </span>
                )}
              </div>
            </>
          ) : (
            <>
              <Users className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-400 font-medium">Select your community...</span>
            </>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden flex flex-col max-h-80 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Search Input */}
          <div className="p-2.5 border-b border-gray-100 bg-gray-50/50">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by community name, city, or country..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C49232]"
                autoFocus
              />
            </div>
          </div>

          {/* Quick Action: List Your Community */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onOpenDrawer();
            }}
            className="w-full px-4 py-3 bg-amber-50/70 hover:bg-amber-100/70 border-b border-amber-100 text-left flex items-center gap-3 transition-colors group cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-[#C49232] text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900 group-hover:text-[#C49232] transition-colors flex items-center gap-1.5">
                Can't find your community?
                <span className="bg-[#C49232] text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                  + List your community
                </span>
              </p>
              <p className="text-[11px] text-gray-500">Quickly add it now without losing your event details</p>
            </div>
          </button>

          {/* Communities List */}
          <div className="overflow-y-auto divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-xs text-gray-500 mb-2">No communities matching "{search}"</p>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenDrawer();
                  }}
                  className="text-xs font-bold text-[#C49232] hover:underline"
                >
                  + Add "{search}" as a new community
                </button>
              </div>
            ) : (
              filtered.map((community) => {
                const isSelected = community.slug === selectedSlug;
                return (
                  <button
                    key={community.slug + community.name}
                    type="button"
                    onClick={() => {
                      onSelect(community);
                      setIsOpen(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors ${
                      isSelected ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="text-base shrink-0">{getFlag(community.country)}</span>
                      <div className="truncate">
                        <p className={`text-xs font-semibold truncate ${isSelected ? 'text-[#C49232]' : 'text-gray-900'}`}>
                          {community.name}
                        </p>
                        {(community.city || community.country) && (
                          <p className="text-[11px] text-gray-400 flex items-center gap-1">
                            <MapPin className="w-3 h-3 inline" />
                            {[community.city, community.country].filter(Boolean).join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#C49232] shrink-0 ml-2" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

