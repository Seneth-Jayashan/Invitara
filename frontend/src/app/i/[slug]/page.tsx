'use client';

import { Suspense, use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Camera,
  CheckCircle2,
  Clock,
  Lock,
  MessageCircle,
  Sparkles,
  XCircle,
} from 'lucide-react';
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
  const [phone, setPhone] = useState('');
  const [rsvpChoice, setRsvpChoice] = useState<'ATTENDING' | 'MAYBE' | 'DECLINED'>(
    'ATTENDING',
  );
  const [plusOnesCount, setPlusOnesCount] = useState(0);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [personalMessage, setPersonalMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [photoName, setPhotoName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');

  const [submittedState, setSubmittedState] = useState<{
    status: string;
    waitlisted: boolean;
    pendingApproval?: boolean;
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
      setPinError('Incorrect PIN. Please check with your host.');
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
        phone: phone.trim() || undefined,
        rsvpStatus: rsvpChoice,
        plusOnesCount: rsvpChoice === 'ATTENDING' ? plusOnesCount : 0,
        dietaryNotes: dietaryNotes.trim() || undefined,
        personalMessage: personalMessage.trim() || undefined,
        inviteToken,
        pin: unlockedPin || undefined,
        website: honeypot,
      });

      setSubmittedState({
        status: res.guest.rsvpStatus,
        waitlisted: res.waitlisted,
        pendingApproval: res.pendingApproval,
        guestName: res.guest.fullName,
        partySize: 1 + res.guest.plusOnesCount,
        pass: res.pass,
      });

      notify({
        tone: res.waitlisted || res.pendingApproval ? 'info' : 'success',
        title: res.pendingApproval
          ? 'RSVP sent for host approval'
          : res.waitlisted
            ? 'Added to waitlist'
            : 'RSVP confirmed!',
      });
    } catch (err) {
      notify({
        tone: 'error',
        title: 'RSVP failed',
        description: (err as Error).message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleShareWhatsAppRsvp = () => {
    if (!invite) return;
    const summary = `Hi! RSVP for ${invite.title}: ${fullName || 'Guest'} — ${rsvpChoice}${rsvpChoice === 'ATTENDING' ? ` (${1 + plusOnesCount} guest/s)` : ''}${personalMessage ? `. Note: ${personalMessage}` : ''}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(summary)}`,
      '_blank',
      'noopener,noreferrer',
    );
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

  const { template } = getInvitationTheme(invite.themeId);
  const accentColor = invite.designConfig?.accentColor || template.accentColor;

  if (invite.locked) {
    return (
      <main
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: template.surfaceBg, color: template.textColor }}
      >
        <div
          className="w-full max-w-md rounded-3xl border p-8 shadow-2xl space-y-5"
          style={{ backgroundColor: template.cardBg, borderColor: `${accentColor}40` }}
        >
          <Lock className="h-7 w-7" style={{ color: accentColor }} aria-hidden="true" />
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-semibold">{invite.title}</h1>
            <p className="text-sm opacity-75">
              Enter your invitation PIN to unlock venue details &amp; RSVP.
            </p>
          </div>
          <form onSubmit={handleUnlockPin} className="space-y-4">
            <Input
              type="password"
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN"
            />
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
    <div
      className="min-h-screen py-8 sm:py-12 px-4"
      style={{ backgroundColor: template.surfaceBg, color: template.textColor }}
    >
      <main className="max-w-4xl mx-auto space-y-8">
        <InvitationCardPreview
          interactiveEnvelope
          data={{
            title: invite.title,
            subtitle: invite.subtitle,
            description: invite.description,
            storyTitle: invite.storyTitle,
            storyBody: invite.storyBody,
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
            openingStyle: invite.openingStyle,
            musicTrackId: invite.musicTrackId,
            designConfig: invite.designConfig,
            sectionsConfig: invite.sectionsConfig,
            dressCode: invite.dressCode,
            scheduleItems: invite.scheduleItems,
            faqItems: invite.faqItems,
            registryLinks: invite.registryLinks,
            galleryPhotos: invite.galleryPhotos,
            guestPhotos: invite.guestPhotos,
            seatingPublished: invite.seatingPublished,
            seatingDirectory: invite.seatingDirectory,
            guestGreetingName: invite.personalizedGuest?.fullName,
            guestSalutationType: invite.personalizedGuest?.salutationType,
            guestTableName: invite.personalizedGuest?.tableName,
            guestSeatNumber: invite.personalizedGuest?.seatNumber,
          }}
          onRsvpClick={scrollToRsvp}
          onDownloadCalendar={() => downloadIcsFile(invite)}
        />

        {/* RSVP & QR Entry Pass */}
        <section
          id="rsvp-section"
          aria-labelledby="rsvp-heading"
          className="rounded-3xl border p-6 sm:p-10 shadow-xl"
          style={{
            backgroundColor: template.cardBg,
            borderColor: `${accentColor}35`,
          }}
        >
          {submittedState ? (
            <div className="space-y-6 text-center">
              {submittedState.pendingApproval ? (
                <div className="space-y-2 max-w-md mx-auto">
                  <Clock className="h-10 w-10 text-amber-500 mx-auto" aria-hidden="true" />
                  <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                    Awaiting Host Approval
                  </h2>
                  <p className="text-sm opacity-80">
                    Thank you, {submittedState.guestName}. Once the host approves your request, your QR pass will unlock here.
                  </p>
                </div>
              ) : submittedState.waitlisted ? (
                <div className="space-y-2 max-w-md mx-auto">
                  <Clock className="h-10 w-10 text-amber-500 mx-auto" aria-hidden="true" />
                  <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                    You&apos;re on the Waitlist
                  </h2>
                </div>
              ) : submittedState.status === 'ATTENDING' && submittedState.pass ? (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <CheckCircle2 className="h-9 w-9 text-emerald-500 mx-auto" aria-hidden="true" />
                    <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                      RSVP Confirmed — See You There!
                    </h2>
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
                <div className="space-y-2">
                  <XCircle className="h-9 w-9 opacity-70 mx-auto" aria-hidden="true" />
                  <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                    Response Recorded
                  </h2>
                </div>
              )}

              <button
                type="button"
                onClick={() => setSubmittedState(null)}
                className="text-xs font-semibold underline underline-offset-4 opacity-75 hover:opacity-100 cursor-pointer"
              >
                Edit my RSVP
              </button>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="space-y-6 max-w-xl mx-auto">
              <div className="text-center space-y-1">
                <h2 id="rsvp-heading" className="font-display text-3xl font-semibold">
                  One-Tap RSVP
                </h2>
                {invite.remainingCapacity !== null &&
                  invite.remainingCapacity !== undefined && (
                    <p className="text-xs opacity-75">
                      {invite.remainingCapacity} spots remaining
                    </p>
                  )}
              </div>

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
                    { value: 'ATTENDING' as const, label: 'Attending' },
                    { value: 'MAYBE' as const, label: 'Tentative' },
                    { value: 'DECLINED' as const, label: 'Not Attending' },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-center justify-center rounded-xl border p-3 text-center text-xs font-semibold cursor-pointer transition-all"
                      style={{
                        backgroundColor:
                          rsvpChoice === opt.value ? accentColor : 'transparent',
                        color:
                          rsvpChoice === opt.value
                            ? template.isDark
                              ? '#111'
                              : '#fff'
                            : template.textColor,
                        borderColor: `${accentColor}45`,
                      }}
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
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-phone">WhatsApp Number</Label>
                  <Input
                    id="rsvp-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 ..."
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-email">Email (optional)</Label>
                  <Input
                    id="rsvp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                {rsvpChoice === 'ATTENDING' && invite.allowPlusOnes && (
                  <div className="space-y-1.5">
                    <Label htmlFor="rsvp-plus">Head Count</Label>
                    <select
                      id="rsvp-plus"
                      value={plusOnesCount}
                      onChange={(e) => setPlusOnesCount(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-input bg-background text-foreground px-3 text-sm"
                    >
                      {Array.from(
                        {
                          length:
                            (invite.personalizedGuest?.plusOnesAllowed ?? 3) + 1,
                        },
                        (_, n) => (
                          <option key={n} value={n}>
                            {n + 1} {n === 0 ? 'Guest' : 'Guests'}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                )}
              </div>

              {rsvpChoice === 'ATTENDING' && invite.collectDietary && (
                <div className="space-y-1.5">
                  <Label htmlFor="rsvp-diet">Dietary Notes</Label>
                  <Input
                    id="rsvp-diet"
                    value={dietaryNotes}
                    onChange={(e) => setDietaryNotes(e.target.value)}
                    placeholder="Vegetarian, gluten-free, allergies..."
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="rsvp-msg">
                  Message for the Hosts (up to 500 chars)
                </Label>
                <Input
                  id="rsvp-msg"
                  maxLength={500}
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  placeholder="Write a warm wish..."
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full py-3.5 text-sm font-semibold shadow-md cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: accentColor,
                    color: template.isDark ? '#111827' : '#ffffff',
                  }}
                >
                  {submitting ? 'Submitting...' : 'Confirm RSVP'}
                </button>
                <button
                  type="button"
                  onClick={handleShareWhatsAppRsvp}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full border py-3.5 text-sm font-semibold cursor-pointer"
                  style={{ borderColor: `${accentColor}45` }}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Reply on WhatsApp
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Share Photo to Guest Gallery */}
        <section
          className="rounded-3xl border p-6 shadow-md space-y-4"
          style={{
            backgroundColor: template.cardBg,
            borderColor: `${accentColor}25`,
          }}
        >
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5" style={{ color: accentColor }} aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold">Share a Photo to the Gallery</h2>
              <p className="text-xs opacity-75">
                Photos are reviewed by the host before appearing on the invitation.
              </p>
            </div>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!photoUrl.trim()) return;
              await invitaraApi.submitGuestPhoto(slug, {
                uploaderName: photoName.trim() || fullName || 'Guest',
                imageUrl: photoUrl.trim(),
                caption: photoCaption.trim() || undefined,
              });
              setPhotoUrl('');
              setPhotoCaption('');
              notify({
                tone: 'success',
                title: 'Photo submitted for host approval!',
              });
            }}
            className="grid gap-3 sm:grid-cols-4"
          >
            <Input
              value={photoName}
              onChange={(e) => setPhotoName(e.target.value)}
              placeholder="Your name"
            />
            <Input
              type="url"
              required
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="Photo URL (https://...)"
            />
            <Input
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
              placeholder="Caption (optional)"
            />
            <Button type="submit">Submit Photo</Button>
          </form>
        </section>

        <footer className="text-center text-xs opacity-65 pt-2 pb-6">
          Powered by{' '}
          <Link href="/" className="font-semibold underline underline-offset-4">
            Invitara
          </Link>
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
