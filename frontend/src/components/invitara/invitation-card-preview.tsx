'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Cake,
  Calendar,
  Clock,
  ExternalLink,
  Gift,
  Heart,
  MapPin,
  Music,
  Pause,
  Play,
  Search,
  Shirt,
  Sparkles,
  Users,
  Video,
  Wine,
} from 'lucide-react';
import { musicPlayer, MUSIC_LIBRARY } from '@/lib/invitara/music';
import { getInvitationTheme } from '@/lib/invitara/themes';
import type {
  FaqItem,
  GuestPhoto,
  RegistryLink,
  SalutationType,
  ScheduleItem,
  SectionConfigItem,
} from '@/lib/invitara/types';

export interface InvitationPreviewData {
  title: string;
  subtitle?: string | null;
  description?: string | null;
  storyTitle?: string | null;
  storyBody?: string | null;
  hostNames?: string | null;
  eventType?: string;
  startsAt?: string;
  endsAt?: string | null;
  timezone?: string;
  venueName?: string | null;
  venueAddress?: string | null;
  venueMapUrl?: string | null;
  isVirtual?: boolean;
  virtualMeetingUrl?: string | null;
  coverImageUrl?: string | null;
  themeId?: string;
  openingStyle?: string;
  musicTrackId?: string | null;
  designConfig?: {
    accentColor?: string;
    envelopeReveal?: boolean;
    fontStyle?: 'editorial' | 'modern';
    showCountdown?: boolean;
  } | null;
  sectionsConfig?: SectionConfigItem[];
  dressCode?: string | null;
  scheduleItems?: ScheduleItem[];
  faqItems?: FaqItem[];
  registryLinks?: RegistryLink[];
  galleryPhotos?: string[];
  guestPhotos?: GuestPhoto[];
  seatingPublished?: boolean;
  seatingDirectory?: Array<{
    fullName: string;
    tableName: string;
    seatNumber?: number | null;
  }>;
  guestGreetingName?: string | null;
  guestSalutationType?: SalutationType;
  guestTableName?: string | null;
  guestSeatNumber?: number | null;
}

interface InvitationCardPreviewProps {
  data: InvitationPreviewData;
  interactiveEnvelope?: boolean;
  onRsvpClick?: () => void;
  onDownloadCalendar?: () => void;
  compact?: boolean;
  phoneFrame?: boolean;
}

function computeCountdown(targetIso?: string) {
  if (!targetIso) return null;
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    passed: false,
  };
}

function formatSalutation(name?: string | null, type?: SalutationType) {
  if (!name) return null;
  if (type === 'COUPLE') return `Dear ${name} & Partner`;
  if (type === 'FAMILY') return `Dear ${name} & Family`;
  return `Dear ${name}`;
}

function ScheduleIcon({ name }: { name?: string }) {
  switch (name) {
    case 'Champagne':
      return <Wine className="h-4 w-4" aria-hidden="true" />;
    case 'Music':
      return <Music className="h-4 w-4" aria-hidden="true" />;
    case 'Cake':
      return <Cake className="h-4 w-4" aria-hidden="true" />;
    case 'Briefcase':
      return <Briefcase className="h-4 w-4" aria-hidden="true" />;
    case 'Rings':
    case 'Poruwa':
      return <Heart className="h-4 w-4" aria-hidden="true" />;
    default:
      return <Sparkles className="h-4 w-4" aria-hidden="true" />;
  }
}

export function InvitationCardPreview({
  data,
  interactiveEnvelope = false,
  onRsvpClick,
  onDownloadCalendar,
  compact = false,
  phoneFrame = false,
}: InvitationCardPreviewProps) {
  const { template } = getInvitationTheme(data.themeId);
  const accentColor = data.designConfig?.accentColor || template.accentColor;
  const openingStyle = data.openingStyle || template.openingStyle;

  const showOpening = Boolean(
    interactiveEnvelope && data.designConfig?.envelopeReveal !== false,
  );
  const [openedOnce, setOpenedOnce] = useState(false);
  const isOpened = !showOpening || openedOnce;

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [seatSearch, setSeatSearch] = useState('');
  const [countdown, setCountdown] = useState(() =>
    computeCountdown(data.startsAt),
  );

  useEffect(() => {
    if (!data.startsAt || data.designConfig?.showCountdown === false) return;
    const immediate = window.setTimeout(() => {
      setCountdown(computeCountdown(data.startsAt));
    }, 0);
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(data.startsAt));
    }, 1000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(id);
    };
  }, [data.startsAt, data.designConfig?.showCountdown]);

  useEffect(() => {
    return () => {
      musicPlayer.stop();
    };
  }, []);

  const toggleMusic = () => {
    if (!data.musicTrackId) return;
    if (musicPlaying) {
      musicPlayer.stop();
      setMusicPlaying(false);
    } else {
      musicPlayer.play(data.musicTrackId, () => setMusicPlaying(false));
      setMusicPlaying(true);
    }
  };

  const trackMeta = useMemo(
    () => MUSIC_LIBRARY.find((m) => m.id === data.musicTrackId) ?? null,
    [data.musicTrackId],
  );

  const formattedDate = useMemo(() => {
    if (!data.startsAt) return 'Date to be announced';
    const d = new Date(data.startsAt);
    if (Number.isNaN(d.getTime())) return 'Date to be announced';
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [data.startsAt]);

  const formattedTime = useMemo(() => {
    if (!data.startsAt) return '';
    const d = new Date(data.startsAt);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
  }, [data.startsAt]);

  const headingFont =
    (data.designConfig?.fontStyle ?? template.fontStyle) === 'modern'
      ? 'font-sans tracking-tight'
      : 'font-display tracking-normal';

  const greetingText = formatSalutation(
    data.guestGreetingName,
    data.guestSalutationType,
  );

  const orderedSections = useMemo(() => {
    if (data.sectionsConfig && data.sectionsConfig.length > 0) {
      return data.sectionsConfig.filter((s) => s.enabled);
    }
    return [
      { id: 'story', label: 'Our Story', enabled: true },
      { id: 'events', label: 'Schedule', enabled: true },
      { id: 'venue', label: 'Venue', enabled: true },
      { id: 'gallery', label: 'Gallery', enabled: true },
      { id: 'seating', label: 'Seating', enabled: true },
      { id: 'faq', label: 'FAQs', enabled: true },
    ];
  }, [data.sectionsConfig]);

  const seatMatches = useMemo(() => {
    if (!seatSearch.trim() || !data.seatingDirectory) return [];
    const q = seatSearch.toLowerCase();
    return data.seatingDirectory
      .filter((entry) => entry.fullName.toLowerCase().includes(q))
      .slice(0, 6);
  }, [seatSearch, data.seatingDirectory]);

  const handleOpenCard = () => {
    setOpenedOnce(true);
    if (data.musicTrackId && !musicPlaying) {
      musicPlayer.play(data.musicTrackId, () => setMusicPlaying(false));
      setMusicPlaying(true);
    }
  };

  if (!isOpened) {
    return (
      <div
        className="rounded-3xl border shadow-2xl overflow-hidden p-8 sm:p-14 text-center transition-all"
        style={{
          background: template.heroGrad,
          color: template.textColor,
          borderColor: `${accentColor}45`,
        }}
      >
        <div className="max-w-md mx-auto space-y-6 py-6">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em]"
            style={{
              backgroundColor: template.badgeBg,
              borderColor: `${accentColor}40`,
              color: accentColor,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {template.name}
          </div>

          {greetingText && (
            <p className="text-base font-semibold">{greetingText}</p>
          )}

          {/* Opening interactive seal / gift box / snow globe / lanyard */}
          <div className="py-2">
            <button
              type="button"
              onClick={handleOpenCard}
              className="group relative mx-auto h-28 w-28 rounded-full border-2 shadow-xl flex flex-col items-center justify-center gap-1 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: template.cardBg,
                borderColor: accentColor,
              }}
            >
              <span className="text-4xl" aria-hidden="true">
                {template.sealEmoji}
              </span>
              <span
                className="text-[9px] font-bold uppercase tracking-widest"
                style={{ color: accentColor }}
              >
                {openingStyle === 'snow-globe'
                  ? 'Shake'
                  : openingStyle === 'gift-box'
                    ? 'Untie'
                    : openingStyle === 'cracker'
                      ? 'Pull'
                      : openingStyle === 'lanyard'
                        ? 'Tap Pass'
                        : 'Open'}
              </span>
            </button>
          </div>

          <div className="space-y-2">
            <h2 className={`text-3xl sm:text-4xl font-semibold ${headingFont}`}>
              {data.hostNames || data.title}
            </h2>
            {data.subtitle && (
              <p className="text-sm sm:text-base opacity-80">{data.subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleOpenCard}
            className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
            style={{
              backgroundColor: accentColor,
              color: template.isDark ? '#111827' : '#ffffff',
            }}
          >
            {template.openingLabel}
          </button>
        </div>
      </div>
    );
  }

  const cardContent = (
    <article
      className="rounded-3xl border shadow-2xl overflow-hidden transition-colors"
      style={{
        backgroundColor: template.surfaceBg,
        color: template.textColor,
        borderColor: `${accentColor}35`,
      }}
    >
      {/* Hero Banner */}
      <header
        className="relative px-6 sm:px-10 pt-8 pb-8 text-center border-b"
        style={{
          background: template.heroGrad,
          borderColor: `${accentColor}30`,
        }}
      >
        {/* Top bar with Music Player */}
        <div className="flex items-center justify-between gap-2 mb-5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{
              backgroundColor: template.badgeBg,
              borderColor: `${accentColor}35`,
              color: accentColor,
            }}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {data.eventType || 'CELEBRATION'}
          </span>

          {trackMeta && (
            <button
              type="button"
              onClick={toggleMusic}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition-opacity hover:opacity-85"
              style={{
                backgroundColor: template.cardBg,
                borderColor: `${accentColor}40`,
              }}
            >
              {musicPlaying ? (
                <Pause className="h-3.5 w-3.5" style={{ color: accentColor }} aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" style={{ color: accentColor }} aria-hidden="true" />
              )}
              <span>{trackMeta.title}</span>
            </button>
          )}
        </div>

        {data.coverImageUrl && (
          <div className="mb-6 overflow-hidden rounded-2xl border border-black/10 max-h-60 mx-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.coverImageUrl}
              alt={data.title}
              className="w-full h-52 object-cover"
            />
          </div>
        )}

        <div className="flex flex-col items-center gap-3 max-w-2xl mx-auto">
          {greetingText && (
            <div
              className="rounded-full px-4 py-1 text-xs font-semibold border"
              style={{
                backgroundColor: template.cardBg,
                borderColor: `${accentColor}40`,
                color: accentColor,
              }}
            >
              {greetingText}
              {data.guestTableName
                ? ` · Seated at ${data.guestTableName}`
                : ''}
            </div>
          )}

          {data.hostNames && (
            <p className="text-xs sm:text-sm uppercase tracking-[0.22em] opacity-75">
              {data.hostNames}
            </p>
          )}

          <h1
            className={`${
              compact || phoneFrame
                ? 'text-3xl sm:text-4xl font-semibold leading-tight'
                : 'text-4xl sm:text-5xl font-semibold leading-[1.08]'
            } ${headingFont}`}
          >
            {data.title || 'Untitled Celebration'}
          </h1>

          {data.subtitle && (
            <p className="text-sm sm:text-base opacity-85 max-w-xl">
              {data.subtitle}
            </p>
          )}

          {/* Countdown Strip */}
          {countdown &&
            !countdown.passed &&
            data.designConfig?.showCountdown !== false && (
              <div
                aria-label="Event countdown"
                className="grid grid-cols-4 gap-2 sm:gap-3 pt-3 w-full max-w-md"
              >
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Min', value: countdown.minutes },
                  { label: 'Sec', value: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl border px-2 py-2.5 text-center shadow-xs"
                    style={{
                      backgroundColor: template.cardBg,
                      borderColor: `${accentColor}30`,
                    }}
                  >
                    <div className="text-lg sm:text-2xl font-bold tabular-nums font-mono">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider opacity-70">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

          {(onRsvpClick || onDownloadCalendar) && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              {onRsvpClick && (
                <button
                  type="button"
                  onClick={onRsvpClick}
                  className="rounded-full px-7 py-3 text-sm font-semibold shadow-md transition-transform hover:scale-[1.02] cursor-pointer"
                  style={{
                    backgroundColor: accentColor,
                    color: template.isDark ? '#111827' : '#ffffff',
                  }}
                >
                  RSVP &amp; Get Pass
                </button>
              )}
              {onDownloadCalendar && (
                <button
                  type="button"
                  onClick={onDownloadCalendar}
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: template.cardBg,
                    borderColor: `${accentColor}35`,
                  }}
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Add to Calendar
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Ordered Dynamic Sections */}
      <div className="px-5 sm:px-9 py-7 space-y-7 max-w-3xl mx-auto">
        {data.description && (
          <p className="text-center text-sm sm:text-base leading-relaxed opacity-85">
            {data.description}
          </p>
        )}

        {orderedSections.map((section) => {
          if (section.id === 'story' && !compact && (data.storyTitle || data.storyBody)) {
            return (
              <section
                key="story"
                className="rounded-2xl border p-6 text-center space-y-2"
                style={{
                  backgroundColor: template.cardBg,
                  borderColor: `${accentColor}25`,
                }}
              >
                <Heart
                  className="h-5 w-5 mx-auto"
                  style={{ color: accentColor }}
                  aria-hidden="true"
                />
                <h2 className={`text-2xl font-semibold ${headingFont}`}>
                  {data.storyTitle || 'Our Story'}
                </h2>
                {data.storyBody && (
                  <p className="text-sm opacity-80 leading-relaxed max-w-xl mx-auto">
                    {data.storyBody}
                  </p>
                )}
              </section>
            );
          }

          if (section.id === 'venue') {
            return (
              <section key="venue" className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div
                    className="rounded-2xl border p-5 space-y-2"
                    style={{
                      backgroundColor: template.cardBg,
                      borderColor: `${accentColor}25`,
                    }}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                      <Clock className="h-4 w-4" style={{ color: accentColor }} aria-hidden="true" />
                      When
                    </div>
                    <p className="font-semibold text-base">{formattedDate}</p>
                    {formattedTime && (
                      <p className="text-sm opacity-80">
                        {formattedTime} {data.timezone ? `(${data.timezone})` : ''}
                      </p>
                    )}
                  </div>

                  <div
                    className="rounded-2xl border p-5 space-y-2"
                    style={{
                      backgroundColor: template.cardBg,
                      borderColor: `${accentColor}25`,
                    }}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                      {data.isVirtual && !data.venueName ? (
                        <Video className="h-4 w-4" style={{ color: accentColor }} aria-hidden="true" />
                      ) : (
                        <MapPin className="h-4 w-4" style={{ color: accentColor }} aria-hidden="true" />
                      )}
                      Where
                    </div>
                    <p className="font-semibold text-base">
                      {data.venueName || (data.isVirtual ? 'Virtual Event' : 'Venue TBA')}
                    </p>
                    {data.venueAddress && (
                      <p className="text-sm opacity-80">{data.venueAddress}</p>
                    )}
                    {data.venueMapUrl && (
                      <a
                        href={data.venueMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4"
                        style={{ color: accentColor }}
                      >
                        Open Google Maps
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                {(data.dressCode || (data.registryLinks && data.registryLinks.length > 0)) && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {data.dressCode && (
                      <div
                        className="rounded-2xl border p-4 flex items-center gap-3"
                        style={{
                          backgroundColor: template.cardBg,
                          borderColor: `${accentColor}25`,
                        }}
                      >
                        <Shirt className="h-5 w-5 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
                        <div>
                          <div className="text-[11px] uppercase tracking-wider opacity-70 font-semibold">
                            Dress Code
                          </div>
                          <p className="text-sm font-medium">{data.dressCode}</p>
                        </div>
                      </div>
                    )}
                    {data.registryLinks && data.registryLinks.length > 0 && (
                      <div
                        className="rounded-2xl border p-4 flex items-center gap-3"
                        style={{
                          backgroundColor: template.cardBg,
                          borderColor: `${accentColor}25`,
                        }}
                      >
                        <Gift className="h-5 w-5 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
                        <div className="flex flex-wrap gap-2">
                          {data.registryLinks.map((link, idx) => (
                            <a
                              key={idx}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold underline"
                              style={{ color: accentColor }}
                            >
                              {link.label}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          }

          if (
            section.id === 'events' &&
            !compact &&
            data.scheduleItems &&
            data.scheduleItems.length > 0
          ) {
            return (
              <section key="events" className="space-y-3">
                <h2 className={`text-2xl font-semibold text-center ${headingFont}`}>
                  Schedule of Events
                </h2>
                <ol className="space-y-2.5">
                  {data.scheduleItems.map((item, idx) => (
                    <li
                      key={`${item.time}-${idx}`}
                      className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      style={{
                        backgroundColor: template.cardBg,
                        borderColor: `${accentColor}25`,
                      }}
                    >
                      <div className="flex items-start sm:items-center gap-3.5">
                        <span
                          className="h-9 w-9 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: template.badgeBg,
                            borderColor: `${accentColor}30`,
                            color: accentColor,
                          }}
                        >
                          <ScheduleIcon name={item.icon} />
                        </span>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold" style={{ color: accentColor }}>
                              {item.time}
                            </span>
                            {item.functionTag && (
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                style={{ backgroundColor: template.badgeBg }}
                              >
                                {item.functionTag}
                              </span>
                            )}
                          </div>
                          <p className="font-semibold text-sm">{item.title}</p>
                          {item.description && (
                            <p className="text-xs opacity-75 mt-0.5">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                      {item.location && (
                        <span className="text-xs opacity-75 sm:text-right">
                          {item.location}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            );
          }

          if (
            section.id === 'seating' &&
            !compact &&
            data.seatingPublished &&
            data.seatingDirectory &&
            data.seatingDirectory.length > 0
          ) {
            return (
              <section
                key="seating"
                className="rounded-2xl border p-5 space-y-3"
                style={{
                  backgroundColor: template.cardBg,
                  borderColor: `${accentColor}30`,
                }}
              >
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" style={{ color: accentColor }} aria-hidden="true" />
                  <h2 className={`text-xl font-semibold ${headingFont}`}>
                    Find Your Table
                  </h2>
                </div>
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" aria-hidden="true" />
                  <input
                    type="search"
                    value={seatSearch}
                    onChange={(e) => setSeatSearch(e.target.value)}
                    placeholder="Type your name to find your seat..."
                    className="w-full h-10 rounded-xl border border-black/15 bg-transparent pl-9 pr-3 text-sm"
                  />
                </div>
                {seatSearch.trim() && (
                  <div className="space-y-1.5">
                    {seatMatches.length === 0 ? (
                      <p className="text-xs opacity-70">No matching guest found.</p>
                    ) : (
                      seatMatches.map((m, i) => (
                        <div
                          key={i}
                          className="rounded-xl px-3.5 py-2 flex items-center justify-between text-sm"
                          style={{ backgroundColor: template.badgeBg }}
                        >
                          <span className="font-semibold">{m.fullName}</span>
                          <span className="font-mono text-xs font-bold" style={{ color: accentColor }}>
                            {m.tableName}
                            {m.seatNumber ? ` · Seat ${m.seatNumber}` : ''}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </section>
            );
          }

          if (
            section.id === 'gallery' &&
            !compact &&
            ((data.galleryPhotos && data.galleryPhotos.length > 0) ||
              (data.guestPhotos && data.guestPhotos.length > 0))
          ) {
            return (
              <section key="gallery" className="space-y-3">
                <h2 className={`text-2xl font-semibold text-center ${headingFont}`}>
                  Moments &amp; Gallery
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {data.galleryPhotos?.map((url, idx) => (
                    <div
                      key={`host-${idx}`}
                      className="rounded-xl overflow-hidden border border-black/10 aspect-square"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="Celebration memory" className="w-full h-full object-cover" />
                    </div>
                  ))}
                  {data.guestPhotos?.map((photo) => (
                    <figure
                      key={photo.id}
                      className="rounded-xl overflow-hidden border border-black/10 bg-black/5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.imageUrl}
                        alt={photo.caption || `Shared by ${photo.uploaderName}`}
                        className="w-full h-36 object-cover"
                      />
                      <figcaption className="p-2 text-[11px] opacity-80 truncate">
                        {photo.caption || photo.uploaderName}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            );
          }

          if (
            section.id === 'faq' &&
            !compact &&
            data.faqItems &&
            data.faqItems.length > 0
          ) {
            return (
              <section key="faq" className="space-y-3">
                <h2 className={`text-2xl font-semibold text-center ${headingFont}`}>
                  Guest Details &amp; FAQs
                </h2>
                <div className="space-y-2">
                  {data.faqItems.map((faq, idx) => (
                    <details
                      key={idx}
                      name="invitation-faq"
                      className="group rounded-2xl border px-5 py-3.5"
                      style={{
                        backgroundColor: template.cardBg,
                        borderColor: `${accentColor}25`,
                      }}
                    >
                      <summary className="cursor-pointer font-semibold text-sm list-none flex items-center justify-between gap-4">
                        <span>{faq.question}</span>
                        <span aria-hidden="true" className="text-lg opacity-60">
                          +
                        </span>
                      </summary>
                      <p className="mt-2 text-sm opacity-80 leading-relaxed">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            );
          }

          return null;
        })}
      </div>
    </article>
  );

  if (phoneFrame) {
    return (
      <div className="mx-auto w-[370px] rounded-[42px] border-[10px] border-neutral-900 bg-neutral-900 shadow-2xl overflow-hidden">
        <div className="bg-neutral-900 py-2 flex justify-center">
          <div className="h-4 w-24 rounded-full bg-neutral-800" />
        </div>
        <div className="max-h-[680px] overflow-y-auto rounded-[28px]">
          {cardContent}
        </div>
      </div>
    );
  }

  return cardContent;
}
