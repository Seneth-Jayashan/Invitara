'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  Gift,
  MapPin,
  Shirt,
  Sparkles,
  Video,
} from 'lucide-react';
import { getInvitationTheme } from '@/lib/invitara/themes';
import type { FaqItem, RegistryLink, ScheduleItem } from '@/lib/invitara/types';
import { cn } from '@/lib/utils';

export interface InvitationPreviewData {
  title: string;
  subtitle?: string | null;
  description?: string | null;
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
  designConfig?: {
    envelopeReveal?: boolean;
    fontStyle?: 'editorial' | 'modern';
    showCountdown?: boolean;
  } | null;
  dressCode?: string | null;
  scheduleItems?: ScheduleItem[];
  faqItems?: FaqItem[];
  registryLinks?: RegistryLink[];
  guestGreetingName?: string | null;
}

interface InvitationCardPreviewProps {
  data: InvitationPreviewData;
  interactiveEnvelope?: boolean;
  onRsvpClick?: () => void;
  onDownloadCalendar?: () => void;
  compact?: boolean;
}

function computeCountdown(targetIso?: string) {
  if (!targetIso) return null;
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, passed: false };
}

export function InvitationCardPreview({
  data,
  interactiveEnvelope = false,
  onRsvpClick,
  onDownloadCalendar,
  compact = false,
}: InvitationCardPreviewProps) {
  const theme = getInvitationTheme(data.themeId);
  const showEnvelope = Boolean(
    interactiveEnvelope && data.designConfig?.envelopeReveal,
  );
  const [envelopeDismissed, setEnvelopeDismissed] = useState(false);
  const opened = !showEnvelope || envelopeDismissed;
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
    data.designConfig?.fontStyle === 'modern'
      ? 'font-sans tracking-tight'
      : 'font-display tracking-normal';

  if (showEnvelope && !opened) {
    return (
      <div
        className={cn(
          'rounded-3xl border shadow-2xl overflow-hidden p-8 sm:p-12 text-center bg-gradient-to-br transition-all',
          theme.heroGradient,
          theme.borderClass,
          theme.isDark ? 'text-[#f5f2eb]' : 'text-[#231d16]',
        )}
      >
        <div className="max-w-md mx-auto space-y-6 py-8">
          <div
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-medium tracking-widest uppercase',
              theme.badgeClass,
            )}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Private Digital Invitation
          </div>
          {data.guestGreetingName && (
            <p className="text-sm opacity-80">
              Prepared especially for{' '}
              <span className="font-semibold">{data.guestGreetingName}</span>
            </p>
          )}
          <h2 className={cn('text-3xl sm:text-4xl font-semibold', headingFont)}>
            {data.hostNames || data.title}
          </h2>
          {data.subtitle && (
            <p className="text-sm sm:text-base opacity-80">{data.subtitle}</p>
          )}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setEnvelopeDismissed(true)}
              className={cn(
                'inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-semibold shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.99] cursor-pointer',
                theme.accentBg,
              )}
            >
              Open Invitation
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      className={cn(
        'rounded-3xl border shadow-2xl overflow-hidden transition-colors',
        theme.surfaceClass,
        theme.borderClass,
      )}
    >
      {/* Hero Banner */}
      <header
        className={cn(
          'relative px-6 sm:px-10 pt-10 pb-9 text-center bg-gradient-to-b border-b',
          theme.heroGradient,
          theme.borderClass,
        )}
      >
        {data.coverImageUrl && (
          <div className="mb-6 overflow-hidden rounded-2xl border border-black/10 max-h-64 mx-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.coverImageUrl}
              alt={data.title}
              className="w-full h-56 object-cover"
            />
          </div>
        )}

        <div className="flex flex-col items-center gap-3 max-w-2xl mx-auto">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]',
              theme.badgeClass,
            )}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {data.eventType || 'CELEBRATION'}
          </span>

          {data.guestGreetingName && (
            <p className="text-sm font-medium opacity-85 mt-1">
              Dear <span className="font-semibold">{data.guestGreetingName}</span>, you are warmly invited
            </p>
          )}

          {data.hostNames && (
            <p className={cn('text-sm uppercase tracking-[0.2em] opacity-75')}>
              {data.hostNames}
            </p>
          )}

          <h1
            className={cn(
              compact
                ? 'text-3xl sm:text-4xl font-semibold leading-tight'
                : 'text-4xl sm:text-5xl font-semibold leading-[1.1]',
              headingFont,
            )}
          >
            {data.title || 'Untitled Celebration'}
          </h1>

          {data.subtitle && (
            <p className="text-base sm:text-lg opacity-80 max-w-xl">
              {data.subtitle}
            </p>
          )}

          {/* Countdown Strip */}
          {countdown &&
            !countdown.passed &&
            data.designConfig?.showCountdown !== false && (
              <div
                aria-label="Event countdown"
                className="grid grid-cols-4 gap-2 sm:gap-3 pt-4 w-full max-w-md"
              >
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Min', value: countdown.minutes },
                  { label: 'Sec', value: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className={cn(
                      'rounded-xl border px-2 py-2.5 text-center backdrop-blur-sm',
                      theme.cardClass,
                    )}
                  >
                    <div className="text-xl sm:text-2xl font-bold tabular-nums font-mono">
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
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              {onRsvpClick && (
                <button
                  type="button"
                  onClick={onRsvpClick}
                  className={cn(
                    'rounded-full px-7 py-3 text-sm font-semibold shadow-md transition-transform hover:scale-[1.02] cursor-pointer',
                    theme.accentBg,
                  )}
                >
                  RSVP &amp; Get Entry Pass
                </button>
              )}
              {onDownloadCalendar && (
                <button
                  type="button"
                  onClick={onDownloadCalendar}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-colors cursor-pointer',
                    theme.cardClass,
                  )}
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Add to Calendar
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Details */}
      <div className="px-6 sm:px-10 py-8 space-y-8 max-w-3xl mx-auto">
        {data.description && (
          <p className="text-center text-sm sm:text-base leading-relaxed opacity-85">
            {data.description}
          </p>
        )}

        {/* Date & Venue Grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={cn('rounded-2xl border p-5 space-y-2', theme.cardClass)}>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-70">
              <Clock className={cn('h-4 w-4', theme.accentText)} aria-hidden="true" />
              When
            </div>
            <p className="font-semibold text-base">{formattedDate}</p>
            {formattedTime && (
              <p className="text-sm opacity-80">
                {formattedTime} {data.timezone ? `(${data.timezone})` : ''}
              </p>
            )}
          </div>

          <div className={cn('rounded-2xl border p-5 space-y-2', theme.cardClass)}>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-70">
              {data.isVirtual && !data.venueName ? (
                <Video className={cn('h-4 w-4', theme.accentText)} aria-hidden="true" />
              ) : (
                <MapPin className={cn('h-4 w-4', theme.accentText)} aria-hidden="true" />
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
                className={cn(
                  'inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4',
                  theme.accentText,
                )}
              >
                Open Directions
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Dress Code & Registry */}
        {(data.dressCode || (data.registryLinks && data.registryLinks.length > 0)) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {data.dressCode && (
              <div className={cn('rounded-2xl border p-5 space-y-1.5', theme.cardClass)}>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                  <Shirt className={cn('h-4 w-4', theme.accentText)} aria-hidden="true" />
                  Dress Code
                </div>
                <p className="text-sm font-medium">{data.dressCode}</p>
              </div>
            )}
            {data.registryLinks && data.registryLinks.length > 0 && (
              <div className={cn('rounded-2xl border p-5 space-y-2', theme.cardClass)}>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                  <Gift className={cn('h-4 w-4', theme.accentText)} aria-hidden="true" />
                  Registry &amp; Links
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.registryLinks.map((link, idx) => (
                    <a
                      key={`${link.label}-${idx}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium hover:opacity-80',
                        theme.badgeClass,
                      )}
                    >
                      {link.label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Schedule Timeline */}
        {!compact && data.scheduleItems && data.scheduleItems.length > 0 && (
          <section aria-labelledby="schedule-heading" className="space-y-4">
            <h2
              id="schedule-heading"
              className={cn('text-2xl font-semibold text-center', headingFont)}
            >
              Schedule of Events
            </h2>
            <ol className="space-y-3">
              {data.scheduleItems.map((item, idx) => (
                <li
                  key={`${item.time}-${idx}`}
                  className={cn(
                    'rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2',
                    theme.cardClass,
                  )}
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <span
                      className={cn(
                        'font-mono text-xs font-semibold rounded-lg border px-2.5 py-1 shrink-0',
                        theme.badgeClass,
                      )}
                    >
                      {item.time}
                    </span>
                    <div>
                      <p className="font-semibold text-sm">{item.title}</p>
                      {item.description && (
                        <p className="text-xs opacity-75 mt-0.5">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                  {item.location && (
                    <span className="text-xs opacity-70 sm:text-right">
                      {item.location}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Exclusive Native <details> FAQ Accordion */}
        {!compact && data.faqItems && data.faqItems.length > 0 && (
          <section aria-labelledby="faq-heading" className="space-y-3">
            <h2
              id="faq-heading"
              className={cn('text-2xl font-semibold text-center', headingFont)}
            >
              Guest Details &amp; FAQs
            </h2>
            <div className="space-y-2.5">
              {data.faqItems.map((faq, idx) => (
                <details
                  key={idx}
                  name="invitation-faq"
                  className={cn(
                    'group rounded-2xl border px-5 py-3.5 transition-colors',
                    theme.cardClass,
                  )}
                >
                  <summary className="cursor-pointer font-semibold text-sm list-none flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className="text-lg leading-none opacity-60 group-open:rotate-45 transition-transform"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2.5 text-sm opacity-80 leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
