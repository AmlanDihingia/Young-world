'use client';

import { useRef, useState, useEffect } from 'react';

const MOMO_DISPLAY = '+256 762 718 065';
const MOMO_FALLBACK = '0762 718 065';

export function GuluCopyMomoButton() {
  const [label, setLabel] = useState('Copy number');

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(MOMO_DISPLAY);
        setLabel('Copied ✓');
      } else {
        setLabel(MOMO_FALLBACK);
      }
    } catch {
      setLabel('Select & copy');
    }
    setTimeout(() => setLabel('Copy number'), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 font-bold text-[15px] px-6 py-3 rounded-[10px] bg-[#F6A51E] hover:bg-[#e39614] text-[#1a1300] transition-colors cursor-pointer self-start active:translate-y-px"
    >
      {label}
    </button>
  );
}

const GALLERY_SHOTS = [
  {
    src: '/communities/gulu/kid.jpg',
    alt: 'Young skater in helmet and sunglasses holding a board',
  },
  {
    src: '/communities/gulu/girls.jpg',
    alt: 'Girl skaters smiling with their boards',
  },
  {
    src: '/communities/gulu/ramp.jpg',
    alt: 'Kids lined up on the ramp at the Gulu skatepark',
  },
  {
    src: '/communities/gulu/four.jpg',
    alt: 'Four young skaters resting on the ramp at sunset',
  },
  {
    src: '/communities/gulu/hero.jpg',
    alt: 'Skaters watching from the ramp at golden hour',
  },
];

export function GuluGallery({ headingClassName }: { headingClassName: string }) {
  const railRef = useRef<HTMLDivElement>(null);

  const step = (direction: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const firstShot = rail.querySelector<HTMLElement>('[data-shot]');
    const width = firstShot ? firstShot.offsetWidth : 300;
    rail.scrollBy({ left: direction * (width + 14), behavior: 'smooth' });
  };

  return (
    <section className="bg-[#121011] py-[62px]">
      <div className="max-w-[1060px] mx-auto px-5">
        <div className="flex justify-between items-end gap-4 flex-wrap">
          <div>
            <div className="font-extrabold uppercase tracking-[0.16em] text-xs text-[#F5333F] mb-3.5">
              In The Park
            </div>
            <h2
              className={`${headingClassName} text-[clamp(30px,5vw,46px)] leading-[0.98] tracking-[0.01em] uppercase text-[#F4F1ED]`}
            >
              This is Gulu
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className="w-[42px] h-[42px] rounded-[10px] border border-[#342f30] bg-[#1b1819] text-[#F4F1ED] hover:border-[#F5333F] hover:text-[#F5333F] text-lg transition-colors cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className="w-[42px] h-[42px] rounded-[10px] border border-[#342f30] bg-[#1b1819] text-[#F4F1ED] hover:border-[#F5333F] hover:text-[#F5333F] text-lg transition-colors cursor-pointer"
            >
              ›
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-2.5 mt-5 [scrollbar-width:thin] [scrollbar-color:#3a3536_transparent]"
        >
          {GALLERY_SHOTS.map((shot) => (
            <div
              key={shot.src}
              data-shot
              className="flex-none min-w-0 w-[clamp(240px,70vw,330px)] aspect-[4/5] snap-start rounded-[14px] overflow-hidden border border-[#342f30] bg-[#1b1819]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.src}
                alt={shot.alt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GuluShareButtons() {
  const [pageUrl, setPageUrl] = useState('https://www.youngworld.live/community/guluskateboardcommunity');
  const [copyLabel, setCopyLabel] = useState('Copy link');

  useEffect(() => {
    setPageUrl(window.location.href.split('#')[0]);
  }, []);

  const title = 'Unleashed — 4th Annual Gulu Skate Contest · Dec 19, Gulu Uganda 🛹';
  const encodedUrl = encodeURIComponent(pageUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(pageUrl);
        setCopyLabel('Link copied ✓');
      } else {
        setCopyLabel('Copy from address bar');
      }
    } catch {
      setCopyLabel('Copy failed');
    }
    setTimeout(() => setCopyLabel('Copy link'), 1600);
  };

  return (
    <div className="flex gap-3 justify-center flex-wrap">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${pageUrl}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center min-w-[120px] font-bold text-[15px] px-6 py-3 rounded-[10px] bg-[#F6A51E] hover:bg-[#e39614] text-[#1a1300] transition-colors"
      >
        WhatsApp
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center min-w-[120px] font-bold text-[15px] px-6 py-3 rounded-[10px] border-[1.5px] border-[#4a4445] hover:border-[#F5333F] hover:text-[#F5333F] text-[#F4F1ED] transition-colors"
      >
        X / Twitter
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center min-w-[120px] font-bold text-[15px] px-6 py-3 rounded-[10px] border-[1.5px] border-[#4a4445] hover:border-[#F5333F] hover:text-[#F5333F] text-[#F4F1ED] transition-colors"
      >
        Facebook
      </a>
      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex items-center justify-center min-w-[120px] font-bold text-[15px] px-6 py-3 rounded-[10px] border-[1.5px] border-[#4a4445] hover:border-[#F5333F] hover:text-[#F5333F] text-[#F4F1ED] transition-colors cursor-pointer"
      >
        {copyLabel}
      </button>
    </div>
  );
}
