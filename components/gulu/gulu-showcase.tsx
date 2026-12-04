import { Users } from 'lucide-react';
import JoinCommunityModal from '@/components/join-community-modal';
import GuluRsvpCard from './gulu-rsvp-card';
import {
  GuluCopyMomoButton,
  GuluGallery,
  GuluShareButtons,
} from './gulu-interactive';
import './gulu-fonts.css';

type UnleashedEvent = {
  id: string;
  slug: string;
  rsvpCount: number;
  capacity: number | null;
} | null;

type Props = {
  event: UnleashedEvent;
};

const NEEDS = [
  '🏆 Winner cash prizes',
  '🛹 Full-setup skateboards',
  '🔩 Decks & wheels',
  '👟 Skate shoes',
  '👕 Event T-shirts',
  '⚙️ Event logistics',
];

const REMITTANCE_APPS = ['WorldRemit', 'Remitly', 'Sendwave', 'Wise'];

const PARTNERS = [
  'Skateistan',
  'Skate & Beyond',
  'Kipp Life',
  'Skate & Grind',
  'Kampala Skateboarding Initiative',
  'Nebbi Community',
  'Dreams of Skate',
];

export default function GuluShowcase({ event }: Props) {
  const spotsLeft =
    event && event.capacity ? event.capacity - event.rsvpCount : null;

  return (
    <main
      className="font-gulu-body min-h-screen bg-[#121011] text-[#F4F1ED] leading-[1.6] overflow-x-hidden"
    >
      {/* HERO */}
      <header
        className="relative min-h-[78vh] flex items-end bg-cover bg-no-repeat"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(18,16,17,.45) 0%, rgba(18,16,17,.52) 45%, rgba(18,16,17,.97) 100%), url('/communities/gulu/hero.jpg')",
          backgroundPosition: 'center 30%',
        }}
      >
        <div className="max-w-[1060px] w-full mx-auto px-5 pt-28 sm:pt-32 pb-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/communities/gulu/logo.jpg"
            alt="Gulu Skateboard Community logo"
            className="w-[76px] h-[76px] rounded-full object-cover border-2 border-white/25 shadow-[0_6px_24px_rgba(0,0,0,.5)] mb-5"
          />

          <div className="font-extrabold uppercase tracking-[0.16em] text-xs text-[#F6A51E]">
            📍 Gulu · Northern Uganda
          </div>

          <h1
            className="font-gulu-display text-[clamp(46px,10vw,98px)] leading-[0.98] tracking-[0.01em] uppercase text-[#F4F1ED] mt-3 mb-0.5 text-balance"
          >
            Gulu Skateboard
            <br />
            Community
          </h1>

          <div
            className="font-gulu-display text-[clamp(18px,3.4vw,30px)] leading-[1.05] uppercase text-[#F4F1ED]/90"
          >
            Local legends on four wheels
          </div>

          <p className="max-w-[540px] text-[#d8d2cd] text-[17px] mt-4 mb-6">
            A grassroots skate crew building confidence, discipline and joy for
            the youth of Gulu — one session, one trick, one kid at a time.
          </p>

          <div className="flex gap-3 flex-wrap items-center">
            <a
              href="#event"
              className="inline-flex items-center gap-2 font-bold text-[15px] px-6 py-3.5 rounded-[10px] bg-[#F5333F] hover:bg-[#d82430] text-white transition-colors"
            >
              The Dec 19 Contest →
            </a>
            <a
              href="#support"
              className="inline-flex items-center gap-2 font-bold text-[15px] px-6 py-3.5 rounded-[10px] border-[1.5px] border-[#4a4445] hover:border-[#F5333F] hover:text-[#F5333F] text-[#F4F1ED] transition-colors"
            >
              Support the crew
            </a>
            <JoinCommunityModal
              communityName="Gulu Skateboard Community"
              communitySlug="guluskateboardcommunity"
              defaultCountry="Uganda"
              buttonClassName="inline-flex items-center gap-2 font-bold text-[15px] px-5 py-3.5 rounded-[10px] border-[1.5px] border-[#C9A227]/60 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#f1dd9f] transition-colors cursor-pointer"
            />
          </div>

          <div className="inline-flex gap-2 flex-wrap mt-6">
            {['Free sessions', 'All ages', 'Street & best-trick', '#GuluSkate'].map(
              (tag) => (
                <span
                  key={tag}
                  className="font-bold text-[11.5px] tracking-[0.08em] uppercase border border-[#F5333F]/50 text-[#ffd7da] px-3 py-1.5 rounded-full"
                >
                  {tag}
                </span>
              )
            )}
          </div>
        </div>
      </header>

      {/* EVENT */}
      <section className="bg-[#1b1819] py-[62px]" id="event">
        <div className="max-w-[1060px] mx-auto px-5">
          <div className="grid grid-cols-1 md:grid-cols-[1.25fr_0.9fr] gap-8 items-start">
            <div>
              <div className="font-extrabold uppercase tracking-[0.16em] text-xs text-[#F5333F] mb-3.5">
                The Main Event
              </div>
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-block bg-[#F6A51E] text-[#1a1300] font-extrabold text-[13px] tracking-[0.04em] uppercase px-3.5 py-1.5 rounded-full">
                  🛹 Free entry — skaters &amp; spectators
                </span>
                {event && event.rsvpCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 bg-[#262223] border border-[#342f30] text-[#F4F1ED] font-bold text-xs px-3 py-1.5 rounded-full">
                    <Users className="w-3.5 h-3.5 text-[#F6A51E]" />
                    {event.rsvpCount} registered
                  </span>
                )}
              </div>

              <h2
                className="font-gulu-display text-[clamp(34px,6vw,60px)] leading-[0.98] tracking-[0.01em] uppercase text-[#F4F1ED] mt-1.5 mb-1"
              >
                Unleashed
              </h2>
              <div
                className="font-gulu-display text-[#F6A51E] text-[clamp(18px,3vw,24px)] uppercase mb-4"
              >
                4th Annual Gulu Skate Contest
              </div>

              <p className="text-[#d6d0cc] text-base">
                The biggest day of the year — around 80–100 skaters from Gulu,
                Kampala and across Northern Uganda go all out for the crown.
                Street and best-trick competitions, mentorship, and pure
                community celebration. Heavy trucks, loud music, pure energy.
              </p>

              <div className="flex flex-col gap-3 my-6">
                <div className="flex gap-3.5 items-start">
                  <div className="flex-none w-[38px] h-[38px] rounded-[9px] bg-[#262223] grid place-items-center text-lg">
                    📅
                  </div>
                  <div>
                    <div className="font-extrabold text-[15px] text-[#F4F1ED]">
                      Saturday, 19 December 2026
                    </div>
                    <div className="text-[#A8A19E] text-[14.5px]">
                      12:00 PM – 6:00 PM
                    </div>
                  </div>
                </div>

                <div className="flex gap-3.5 items-start">
                  <div className="flex-none w-[38px] h-[38px] rounded-[9px] bg-[#262223] grid place-items-center text-lg">
                    📍
                  </div>
                  <div>
                    <div className="font-extrabold text-[15px] text-[#F4F1ED]">
                      Gulu Skateboard Community Skatepark
                    </div>
                    <div className="text-[#A8A19E] text-[14.5px]">
                      Koro Rom, Gulu — Northern Uganda
                    </div>
                  </div>
                </div>

                <div className="flex gap-3.5 items-start">
                  <div className="flex-none w-[38px] h-[38px] rounded-[9px] bg-[#262223] grid place-items-center text-lg">
                    🏆
                  </div>
                  <div>
                    <div className="font-extrabold text-[15px] text-[#F4F1ED]">
                      Street &amp; Best-Trick Competitions
                    </div>
                    <div className="text-[#A8A19E] text-[14.5px]">
                      Cash prizes, full-setup boards, decks, wheels &amp; skate
                      shoes for the winners
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 flex-wrap mt-6">
                <a
                  href="#rsvp"
                  className="inline-flex items-center gap-2 font-bold text-[15px] px-6 py-3.5 rounded-[10px] bg-[#F5333F] hover:bg-[#d82430] text-white transition-colors"
                >
                  RSVP for the contest
                </a>
                <a
                  href="#share"
                  className="inline-flex items-center gap-2 font-bold text-[15px] px-6 py-3.5 rounded-[10px] border-[1.5px] border-[#4a4445] hover:border-[#F5333F] hover:text-[#F5333F] text-[#F4F1ED] transition-colors"
                >
                  Share the event
                </a>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#342f30] shadow-[0_12px_40px_rgba(0,0,0,.4)] max-w-[420px] md:max-w-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/communities/gulu/poster.jpg"
                alt="Unleashed 4th Edition Skateboarding Contest poster — 19 December 2026, Gulu Skateboard Community Skatepark"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* RSVP */}
      <section className="bg-[#121011] py-[62px]" id="rsvp">
        <div className="max-w-[1060px] mx-auto px-5">
          <GuluRsvpCard
            eventId={event?.id}
            eventSlug={event?.slug}
            spotsLeft={spotsLeft}
            headingClassName="font-gulu-display"
          />
        </div>
      </section>

      {/* SUPPORT / FUND */}
      <section
        className="py-[62px]"
        id="support"
        style={{
          background: 'linear-gradient(180deg, #1b1819, #15090a)',
        }}
      >
        <div className="max-w-[1060px] mx-auto px-5">
          <span className="inline-flex items-center gap-2 bg-[#F5333F]/10 border border-[#F5333F] text-[#ffd7da] font-bold text-[11.5px] tracking-[0.1em] uppercase px-3 py-1.5 rounded-full mb-3.5">
            ✓ Young World Community Partner
          </span>

          <h2
            className="font-gulu-display text-[clamp(30px,5vw,46px)] leading-[0.98] tracking-[0.01em] uppercase text-[#F4F1ED] mb-2"
          >
            Back the contest
          </h2>
          <p className="text-[#d6d0cc] max-w-[620px] text-base mb-6">
            Every shilling goes to giving these kids a day they&apos;ll never
            forget — and the gear to keep skating long after.
          </p>

          <div className="flex gap-2.5 flex-wrap mb-7">
            {NEEDS.map((item) => (
              <span
                key={item}
                className="bg-[#262223] border border-[#342f30] rounded-full px-4 py-2 text-[13.5px] text-[#e7e1dd]"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-[#1b1819] border border-[#342f30] rounded-2xl p-5 sm:p-6 flex flex-col">
              <div className="font-extrabold text-xs tracking-[0.08em] uppercase text-[#F6A51E] mb-2.5">
                🇺🇬 In Uganda &amp; East Africa
              </div>
              <h3 className="font-extrabold text-lg text-[#F4F1ED] mb-1.5">
                Mobile Money — instant
              </h3>
              <p className="text-[#A8A19E] text-[13.5px] mb-3.5">
                The fastest way to give if you&apos;re in the region.
              </p>
              <div
                className="font-gulu-display text-[clamp(22px,4.6vw,30px)] tracking-[0.02em] text-[#F4F1ED]"
              >
                +256 762 718 065
              </div>
              <div className="text-[#A8A19E] text-[13px] mt-0.5 mb-4">
                Concy Acaa · Gulu Skateboard Community
              </div>
              <div className="flex-1" />
              <GuluCopyMomoButton />
            </div>

            <div className="bg-[#1b1819] border border-[#342f30] rounded-2xl p-5 sm:p-6 flex flex-col">
              <div className="font-extrabold text-xs tracking-[0.08em] uppercase text-[#F6A51E] mb-2.5">
                🌍 Giving from anywhere else
              </div>
              <h3 className="font-extrabold text-lg text-[#F4F1ED] mb-1.5">
                Send from abroad
              </h3>
              <p className="text-[#A8A19E] text-[13.5px] mb-3.5">
                Send to the Mobile Money number using any of these apps — they
                pay straight to the crew:
              </p>
              <div className="flex gap-2 flex-wrap mb-2">
                {REMITTANCE_APPS.map((app) => (
                  <span
                    key={app}
                    className="bg-[#262223] border border-[#342f30] rounded-full px-3 py-1.5 text-[12.5px] text-[#e7e1dd]"
                  >
                    {app}
                  </span>
                ))}
              </div>
              <div className="flex-1" />
              <a
                href="#contact"
                className="inline-flex items-center gap-2 font-bold text-[15px] px-6 py-3 rounded-[10px] border-[1.5px] border-[#4a4445] hover:border-[#F5333F] hover:text-[#F5333F] text-[#F4F1ED] transition-colors self-start mt-3.5"
              >
                Donate by card →
              </a>
              <div className="text-xs text-[#A8A19E] mt-3">
                One-tap card giving is being set up. For now, use an app above,
                or tap “Donate by card” to reach the team.
              </div>
            </div>
          </div>

          <div className="flex gap-4 items-center justify-between flex-wrap bg-[#262223] border border-[#342f30] rounded-[14px] p-4 sm:p-5 mb-4">
            <div className="text-sm text-[#e2dcd8] max-w-[420px]">
              <b className="text-[#F4F1ED]">Rather give gear than money?</b>{' '}
              Boards, decks, wheels, shoes and helmets keep these kids skating
              long after the contest.
            </div>
            <a
              href="https://wa.me/256762718065?text=Hi%20Gulu%20Skateboard%20Community%21%20I%20would%20like%20to%20donate%20in%20kind%20-%20gear%2C%20boards%2C%20shoes%20or%20equipment.%20What%20do%20you%20need%20most%3F%20%F0%9F%9B%B9"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-bold text-[15px] px-6 py-3.5 rounded-[10px] bg-[#25D366] hover:bg-[#1fb959] text-[#07340f] transition-colors"
            >
              🎁 Donate in kind — WhatsApp
            </a>
          </div>

          <div className="text-[13px] text-[#A8A19E] flex gap-2.5 items-start max-w-[580px]">
            <span>🔒</span>
            <div>
              <b className="text-[#F4F1ED]">
                100% goes directly to the community.
              </b>{' '}
              Funds land on Gulu Skateboard Community&apos;s own Mobile Money —
              Young World never holds them. We verify the community and the
              cause, and the team shares proof of where it went.
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <GuluGallery headingClassName="font-gulu-display" />

      {/* PARTNERS */}
      <section className="bg-[#1b1819] py-[62px]">
        <div className="max-w-[1060px] mx-auto px-5">
          <div className="font-extrabold uppercase tracking-[0.16em] text-xs text-[#F5333F] mb-3.5">
            In Partnership With
          </div>
          <h2
            className="font-gulu-display text-[clamp(22px,4vw,32px)] leading-[0.98] tracking-[0.01em] uppercase text-[#F4F1ED] mb-4"
          >
            The skate family behind the day
          </h2>
          <div className="flex gap-2.5 flex-wrap">
            {PARTNERS.map((partner) => (
              <span
                key={partner}
                className="bg-[#262223] border border-[#342f30] rounded-[10px] px-4 py-2.5 font-semibold text-sm text-[#e2dcd8]"
              >
                {partner}
              </span>
            ))}
            <span className="bg-[#262223] border border-[#C9A227] rounded-[10px] px-4 py-2.5 font-semibold text-sm text-[#f1dd9f]">
              Young World
            </span>
          </div>
        </div>
      </section>

      {/* GET IN TOUCH */}
      <section className="bg-[#1b1819] border-t border-[#262223] py-[62px]" id="contact">
        <div className="max-w-[1060px] mx-auto px-5">
          <div className="font-extrabold uppercase tracking-[0.16em] text-xs text-[#F5333F] mb-3.5">
            Get In Touch
          </div>
          <h2
            className="font-gulu-display text-[clamp(28px,5vw,42px)] leading-[0.98] tracking-[0.01em] uppercase text-[#F4F1ED] mb-2"
          >
            Reach the crew directly
          </h2>
          <p className="text-[#A8A19E] max-w-[560px] mb-6">
            Want to support, partner, send gear, or just connect with the
            skaters in Gulu? Message them straight away.
          </p>
          <div className="flex gap-3 flex-wrap">
            <a
              href="https://wa.me/256762718065?text=Hi%20Gulu%20Skateboard%20Community%21%20I%20found%20your%20page%20on%20Young%20World%20and%20would%20love%20to%20connect%20and%20support%20%F0%9F%9B%B9"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-bold text-base px-6 py-3.5 rounded-[10px] bg-[#25D366] hover:bg-[#1fb959] text-[#07340f] transition-colors"
            >
              💬 Chat on WhatsApp
            </a>
          </div>
          <div className="mt-4 text-[13.5px] text-[#A8A19E]">
            WhatsApp / Mobile Money:{' '}
            <b className="text-[#F4F1ED]">+256 762 718 065</b> · Gulu Skateboard
            Community · Gulu, Northern Uganda
          </div>
        </div>
      </section>

      {/* SHARE */}
      <section className="bg-[#121011] py-[62px] text-center" id="share">
        <div className="max-w-[1060px] mx-auto px-5">
          <div className="font-extrabold uppercase tracking-[0.16em] text-xs text-[#F5333F] mb-3.5">
            Spread The Word
          </div>
          <h2
            className="font-gulu-display text-[clamp(26px,5vw,40px)] leading-[0.98] tracking-[0.01em] uppercase text-[#F4F1ED] mb-2"
          >
            Help fill the park
          </h2>
          <p className="text-[#A8A19E] mb-5">
            The more people who see it, the bigger the day for these kids.
          </p>
          <GuluShareButtons />
        </div>
      </section>
    </main>
  );
}
