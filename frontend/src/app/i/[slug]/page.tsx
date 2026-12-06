'use client';

import { Suspense, use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, Lock, Sparkles, XCircle } from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import { getInvitationTheme } from '@/lib/invitara/themes';
import type { PassPayload, PublicInvitationResponse } from '@/lib/invitara/types';
import { InvitationCardPreview } from '@/components/invitara/invitation-card-preview';
import { QrPassCard } from '@/components/invitara/qr-pass-card';
import { useToast } from '@/components/invitara/toast-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function downloadIcsFile(invite: PublicInvitationResponse) {
  if (!invite.startsAt) return;
  const format = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const esc = (s: string) =>
    s
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');

  const start = new Date(invite.startsAt);
  const end = invite.endsAt
    ? new Date(invite.endsAt)
    : new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const location = [invite.venueName, invite.venueAddress]
    .filter(Boolean)
    .join(', ');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Invitara//Digital Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${invite.id}@invitara.app`,
    `DTSTAMP:${format(new Date())}`,
    `DTSTART:${format(start)}`,
    `DTEND:${format(end)}`,
    `SUMMARY:${esc(invite.title)}`,
    ...(invite.description ? [`DESCRIPTION:${esc(invite.description)}`] : []),
    ...(location ? [`LOCATION:${esc(location)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${invite.slug}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

function PublicInvitationContent({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get('token') ?? undefined;
  const { notify } = useToast();

  const [invite, setInvite] = useState<PublicInvitationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [unlockedPin, setUnlockedPin] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [rsvpChoice, setRsvpChoice] = useState<'ATTENDING' | 'MAYBE' | 'DECLINED'>(
    'ATTENDING',
  );
  const [plusOnesCount, setPlusOnesCount] = useState(0);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [personalMessage, setPersonalMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [submittedState, setSubmittedState] = useState<{
    status: string;
    waitlisted: boolean;
    guestName: string;
    partySize: number;
    pass: PassPayload | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    invitaraApi
      .getPublicInvitation(slug, inviteToken)
      .then((res) => {
        if (!active) return;
        setInvite(res);
        if (res?.personalizedGuest) {
          const g = res.personalizedGuest;
          setFullName(g.fullName);
          setEmail(g.email ?? '');
          setPlusOnesCount(g.plusOnesCount);
          setDietaryNotes(g.dietaryNotes ?? '');
          setSongRequest(g.songRequest ?? '');
          setPersonalMessage(g.personalMessage ?? '');
          if (g.pass) {
            setSubmittedState({
              status: g.rsvpStatus,
              waitlisted: g.rsvpStatus === 'WAITLISTED',
              guestName: g.fullName,
              partySize: 1 + g.plusOnesCount,
              pass: g.pass,
            });
          }
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, inviteToken]);

  const handleUnlockPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    const res = await invitaraApi.verifyInvitationPin(slug, pinInput, inviteToken);
    if (!res || res.locked) {
      setPinError('Incorrect PIN. Please check with your event host.');
      return;
    }
    setUnlockedPin(pinInput);
    setInvite(res);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invite || !fullName.trim()) return;
    setSubmitting(true);
    try {
      const res = await invitaraApi.submitPublicRsvp(slug, {
        fullName: fullName.trim(),
        email: email.trim() || undefined,
        rsvpStatus: rsvpChoice,
        plusOnesCount: rsvpChoice === 'ATTENDING' ? plusOnesCount : 0,
        dietaryNotes: dietaryNotes.trim() || undefined,
        songRequest: songRequest.trim() || undefined,
        personalMessage: personalMessage.trim() || undefined,
        inviteToken,
        pin: unlockedPin || undefined,
        website: honeypot,
      });

      setSubmittedState({
        status: res.guest.rsvpStatus,
        waitlisted: res.waitlisted,
        guestName: res.guest.fullName,
        partySize: 1 + res.guest.plusOnesCount,
        pass: res.pass,
      });

      notify({
        tone: res.waitlisted ? 'info' : 'success',
        title: res.waitlisted
          ? 'Added to waitlist'
          : 'RSVP confirmed!',
      });
    } catch (err) {
      notify({
        tone: 'error',
        title: 'RSVP could not be submitted',
        description: (err as Error).message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-background">
        <p className="text-sm text-muted-foreground">Loading invitation...</p>
      </main>
    );
  }

  if (!invite) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="max-w-md text-center space-y-4">
          <Sparkles className="h-10 w-10 text-primary mx-auto" aria-hidden="true" />
          <h1 className="text-2xl font-bold">Invitation unavailable</h1>
          <p className="text-sm text-muted-foreground">
            This invitation link may be unpublished or no longer active.
          </p>
          <Link
            href="/"
            className="inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Return to Invitara
          </Link>
        </div>
      </main>
    );
  }

  const theme = getInvitationTheme(invite.themeId);

  if (invite.locked) {
    return (
      <main className={`min-h-screen flex items-center justify-center p-4 ${theme.surfaceClass}`}>
        <div className={`w-full max-w-md rounded-3xl border p-8 shadow-2xl space-y-5 ${theme.cardClass}`}>
          <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary inline-flex items-center justify-center">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-semibold">{invite.title}</h1>
            <p className="text-sm opacity-75">
              This private event requires an access PIN to view details and RSVP.
            </p>
          </div>
          <form onSubmit={handleUnlockPin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="invite-pin">Access PIN</Label>
              <Input
                id="invite-pin"
                type="password"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN"
              />
            </div>
            {pinError && (
              <p role="alert" className="text-xs text-destructive font-medium">
                {pinError}
              </p>
            )}
            <Button type="submit" className="w-full">
              Unlock Invitation
            </Button>
          </form>
        </div>
      </main>
    );
  }

  const scrollToRsvp = () => {
    document.getElementById('rsvp-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen py-8 sm:py-12 px-4 ${theme.surfaceClass}`}>
      <main className="max-w-4xl mx-auto space-y-8">
        <InvitationCardPreview
          interactiveEnvelope
          data={{
            title: invite.title,
            subtitle: invite.subtitle,
            description: invite.description,
            hostNames: invite.hostNames,
            eventType: invite.eventType,
            startsAt: invite.startsAt,
            endsAt: invite.endsAt,
            timezone: invite.timezone,
            venueName: invite.venueName,
            venueAddress: invite.venueAddress,
            venueMapUrl: invite.venueMapUrl,
            isVirtual: invite.isVirtual,
            virtualMeetingUrl: invite.virtualMeetingUrl,
            coverImageUrl: invite.coverImageUrl,
            themeId: invite.themeId,
            designConfig: invite.designConfig,
            dressCode: invite.dressCode,
            scheduleItems: invite.scheduleItems,
            faqItems: invite.faqItems,
            registryLinks: invite.registryLinks,
            guestGreetingName: invite.personalizedGuest?.fullName,
          }}
          onRsvpClick={scrollToRsvp}
          onDownloadCalendar={() => downloadIcsFile(invite)}
        />

        {/* RSVP & QR Entry Pass Section */}
        <section
          id="rsvp-section"
          aria-labelledby="rsvp-heading"
          className={`rounded-3xl border p-6 sm:p-10 shadow-xl ${theme.cardClass}`}
        >
          {submittedState ? (
            <div className="space-y-6 text-center">
              {submittedState.waitlisted ? (
                <div className="space-y-2 max-w-md mx-auto">
                  <Clock className="h-10 w-10 text-amber-500 mx-auto" aria-hidden="true" />
                  <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                    You&apos;re on the Priority Waitlist
                  </h2>
                  <p className="text-sm opacity-80">
                    Thank you, {submittedState.guestName}. This event is currently at capacity—we&apos;ll notify you if a seat opens.
                  </p>
                </div>
              ) : submittedState.status === 'ATTENDING' && submittedState.pass ? (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <CheckCircle2
                      className="h-9 w-9 text-emerald-500 mx-auto"
                      aria-hidden="true"
                    />
                    <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                      RSVP Confirmed — See You There!
                    </h2>
                    <p className="text-sm opacity-80">
                      Present this QR pass at check-in for express entry.
                    </p>
                  </div>
                  <QrPassCard
                    eventTitle={invite.title}
                    guestName={submittedState.guestName}
                    partySize={submittedState.partySize}
                    signedPassToken={submittedState.pass.signedPassToken}
                    qrDataUrl={submittedState.pass.qrDataUrl}
                    venueName={invite.venueName}
                    startsAt={invite.startsAt}
                  />
                </div>
              ) : (
                <div className="space-y-2 max-w-md mx-auto">
                  <XCircle className="h-9 w-9 opacity-70 mx-auto" aria-hidden="true" />
                  <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                    Response Recorded
                  </h2>
                  <p className="text-sm opacity-80">
                    Thank you for letting us know, {submittedState.guestName}.
                  </p>
                </div>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => setSubmittedState(null)}
                  className="text-xs font-semibold underline underline-offset-4 opacity-75 hover:opacity-100 cursor-pointer"
                >
                  Update my RSVP details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="space-y-6 max-w-xl mx-auto">
              <div className="text-center space-y-1">
                <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                  Confirm Your Attendance
                </h2>
                {invite.remainingCapacity !== null &&
                  invite.remainingCapacity !== undefined && (
                    <p className="text-xs opacity-75">
                      {invite.remainingCapacity > 0
                        ? `${invite.remainingCapacity} spots remaining`
                        : 'Event at capacity — new confirmations join the waitlist'}
                    </p>
                  )}
              </div>

              {/* Honeypot field hidden from users and assistive tech */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                aria-hidden="true"
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="visually-hidden"
              />

              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold">Will you attend?</legend>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { value: 'ATTENDING' as const, label: 'Joyfully Accepts' },
                    { value: 'MAYBE' as const, label: 'Tentative' },
                    { value: 'DECLINED' as const, label: 'Regretfully Declines' },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center text-xs font-semibold cursor-pointer transition-all ${rsvpChoice === opt.value
                          ? `${theme.badgeClass} ring-2 ring-current`
                          : `${theme.borderClass} opacity-75 hover:opacity-100`
                        }`}
                    >
                      <input
                        type="radio"
                        name="rsvpStatus"
                        value={opt.value}
                        checked={rsvpChoice === opt.value}
                        onChange={() => setRsvpChoice(opt.value)}
                        className="sr-only"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-name">Full Name</Label>
                  <Input
                    id="rsvp-name"
                    name="fullName"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-email">Email (for pass receipt)</Label>
                  <Input
                    id="rsvp-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {rsvpChoice === 'ATTENDING' && invite.allowPlusOnes && (
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-plus">Additional Guests (+1s)</Label>
                  <select
                    id="rsvp-plus"
                    value={plusOnesCount}
                    onChange={(e) => setPlusOnesCount(Number(e.target.value))}
                    className="h-10 w-full rounded-lg border border-input bg-background text-foreground px-3 text-sm"
                  >
                    {Array.from(
                      {
                        length:
                          (invite.personalizedGuest?.plusOnesAllowed ?? 3) + 1,
                      },
                      (_, n) => (
                        <option key={n} value={n}>
                          {n === 0
                            ? 'Just myself (1 guest total)'
                            : `+${n} companion${n > 1 ? 's' : ''} (${n + 1} total)`}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              )}

              {rsvpChoice === 'ATTENDING' && invite.collectDietary && (
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-dietary">
                    Dietary Requirements or Allergies
                  </Label>
                  <Input
                    id="rsvp-dietary"
                    value={dietaryNotes}
                    onChange={(e) => setDietaryNotes(e.target.value)}
                    placeholder="e.g. Vegetarian, gluten-free, nut allergy"
                  />
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-song">Song Request (optional)</Label>
                  <Input
                    id="rsvp-song"
                    value={songRequest}
                    onChange={(e) => setSongRequest(e.target.value)}
                    placeholder="What brings you to the floor?"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-note">Note for the Hosts</Label>
                  <Input
                    id="rsvp-note"
                    value={personalMessage}
                    onChange={(e) => setPersonalMessage(e.target.value)}
                    placeholder="Warm wishes..."
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full rounded-full py-3.5 text-sm font-semibold shadow-md transition-transform hover:scale-[1.01] cursor-pointer disabled:opacity-60 ${theme.accentBg}`}
              >
                {submitting ? 'Submitting RSVP...' : 'Confirm RSVP'}
              </button>
            </form>
          )}
        </section>

        <footer className="text-center text-xs opacity-65 pt-2 pb-6">
          Powered by{' '}
          <Link href="/" className="font-semibold underline underline-offset-4">
            Invitara
          </Link>{' '}
          · {invite.organization?.name ?? 'Smart Digital Invitations'}
        </footer>
      </main>
    </div>
  );
}

export default function PublicInvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center p-6 bg-background">
          <p className="text-sm text-muted-foreground">Preparing invitation...</p>
        </main>
      }
    >
      <PublicInvitationContent slug={slug} />
    </Suspense>
  );
}

