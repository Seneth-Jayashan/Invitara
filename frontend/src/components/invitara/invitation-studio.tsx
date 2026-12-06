'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  Lock,
  Monitor,
  Palette,
  Plus,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import { INVITATION_THEMES, type InvitationThemeId } from '@/lib/invitara/themes';
import type {
  EventStatus,
  EventType,
  FaqItem,
  InvitaraEvent,
  ScheduleItem,
} from '@/lib/invitara/types';
import { InvitationCardPreview } from './invitation-card-preview';
import { CopyButton } from './copy-button';
import { useToast } from './toast-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface InvitationStudioProps {
  initialEvent?: InvitaraEvent | null;
}

const EVENT_TYPES: Array<{ value: EventType; label: string }> = [
  { value: 'WEDDING', label: 'Wedding' },
  { value: 'GALA', label: 'Gala & Fundraiser' },
  { value: 'CORPORATE', label: 'Corporate Event' },
  { value: 'CONFERENCE', label: 'Conference / Summit' },
  { value: 'BIRTHDAY', label: 'Birthday & Milestone' },
  { value: 'GRADUATION', label: 'Graduation' },
  { value: 'RELIGIOUS', label: 'Religious Ceremony' },
  { value: 'OTHER', label: 'Other Celebration' },
];

type StudioTab = 'details' | 'design' | 'program' | 'security';

function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) {
    const d = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 16);
}

export function InvitationStudio({ initialEvent }: InvitationStudioProps) {
  const router = useRouter();
  const { notify } = useToast();
  const isEditing = Boolean(initialEvent?.id);

  const [activeTab, setActiveTab] = useState<StudioTab>('details');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState(initialEvent?.title ?? 'Summer Garden Soirée');
  const [subtitle, setSubtitle] = useState(
    initialEvent?.subtitle ?? 'An evening of music, dining & celebration',
  );
  const [hostNames, setHostNames] = useState(
    initialEvent?.hostNames ?? 'Hosted by Invitara Studio',
  );
  const [description, setDescription] = useState(
    initialEvent?.description ??
      'Join us for an unforgettable gathering. Please confirm your attendance below to receive your personal QR entry pass.',
  );
  const [eventType, setEventType] = useState<EventType>(
    initialEvent?.eventType ?? 'GALA',
  );
  const [status, setStatus] = useState<EventStatus>(
    initialEvent?.status ?? 'PUBLISHED',
  );
  const [startsAt, setStartsAt] = useState(
    toLocalDateTimeInput(initialEvent?.startsAt),
  );
  const [timezone, setTimezone] = useState(
    initialEvent?.timezone ?? 'America/New_York',
  );
  const [venueName, setVenueName] = useState(
    initialEvent?.venueName ?? 'The Glass Pavilion',
  );
  const [venueAddress, setVenueAddress] = useState(
    initialEvent?.venueAddress ?? '120 Mercer Street, New York, NY',
  );
  const [venueMapUrl, setVenueMapUrl] = useState(initialEvent?.venueMapUrl ?? '');
  const [isVirtual, setIsVirtual] = useState(initialEvent?.isVirtual ?? false);
  const [virtualMeetingUrl, setVirtualMeetingUrl] = useState(
    initialEvent?.virtualMeetingUrl ?? '',
  );
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialEvent?.coverImageUrl ?? '',
  );
  const [dressCode, setDressCode] = useState(
    initialEvent?.dressCode ?? 'Cocktail / Evening Attire',
  );
  const [themeId, setThemeId] = useState<string>(
    initialEvent?.themeId ?? 'champagne-editorial',
  );
  const [envelopeReveal, setEnvelopeReveal] = useState(
    initialEvent?.designConfig?.envelopeReveal ?? true,
  );
  const [fontStyle, setFontStyle] = useState<'editorial' | 'modern'>(
    initialEvent?.designConfig?.fontStyle ?? 'editorial',
  );
  const [showCountdown, setShowCountdown] = useState(
    initialEvent?.designConfig?.showCountdown ?? true,
  );
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>(
    initialEvent?.scheduleItems?.length
      ? initialEvent.scheduleItems
      : [
          { time: '6:30 PM', title: 'Welcome Reception & Drinks', location: 'Terrace' },
          { time: '7:30 PM', title: 'Dinner & Celebration', location: 'Main Hall' },
        ],
  );
  const [faqItems, setFaqItems] = useState<FaqItem[]>(
    initialEvent?.faqItems?.length
      ? initialEvent.faqItems
      : [
          {
            question: 'How do I check in at the venue?',
            answer:
              'Present the QR entry pass unlocked right after your RSVP confirmation.',
          },
        ],
  );
  const [maxCapacity, setMaxCapacity] = useState<string>(
    initialEvent?.maxCapacity ? String(initialEvent.maxCapacity) : '150',
  );
  const [allowPlusOnes, setAllowPlusOnes] = useState(
    initialEvent?.allowPlusOnes ?? true,
  );
  const [collectDietary, setCollectDietary] = useState(
    initialEvent?.collectDietary ?? true,
  );
  const [isPasswordProtected, setIsPasswordProtected] = useState(
    initialEvent?.isPasswordProtected ?? false,
  );
  const [accessPin, setAccessPin] = useState('');

  const handleSave = async (targetStatus?: EventStatus) => {
    if (!title.trim()) {
      notify({
        tone: 'error',
        title: 'Event title required',
        description: 'Please enter a title for your invitation.',
      });
      return;
    }

    setSaving(true);
    const nextStatus = targetStatus ?? status;
    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      hostNames: hostNames.trim() || null,
      description: description.trim() || null,
      eventType,
      status: nextStatus,
      startsAt: startsAt ? new Date(startsAt).toISOString() : new Date().toISOString(),
      timezone: timezone.trim() || 'UTC',
      venueName: venueName.trim() || null,
      venueAddress: venueAddress.trim() || null,
      venueMapUrl: venueMapUrl.trim() || null,
      isVirtual,
      virtualMeetingUrl: virtualMeetingUrl.trim() || null,
      coverImageUrl: coverImageUrl.trim() || null,
      dressCode: dressCode.trim() || null,
      themeId,
      designConfig: {
        envelopeReveal,
        fontStyle,
        showCountdown,
      },
      scheduleItems: scheduleItems.filter((s) => s.title.trim()),
      faqItems: faqItems.filter((f) => f.question.trim() && f.answer.trim()),
      maxCapacity: maxCapacity ? Number(maxCapacity) : null,
      allowPlusOnes,
      collectDietary,
      isPasswordProtected,
      ...(accessPin.trim() ? { accessPin: accessPin.trim() } : {}),
    };

    try {
      if (isEditing && initialEvent) {
        await invitaraApi.updateEvent(initialEvent.id, payload);
        setStatus(nextStatus);
        notify({
          tone: 'success',
          title:
            nextStatus === 'PUBLISHED'
              ? 'Invitation published & saved'
              : 'Draft saved',
        });
      } else {
        const created = await invitaraApi.createEvent(payload);
        notify({
          tone: 'success',
          title: 'Invitation created',
          description: 'Opening your live studio workspace.',
        });
        router.push(`/dashboard/invitations/${created.id}`);
      }
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Could not save invitation',
        description: (err as Error).message,
      });
    } finally {
      setSaving(false);
    }
  };

  const publicUrl =
    initialEvent && typeof window !== 'undefined'
      ? `${window.location.origin}/i/${initialEvent.slug}`
      : initialEvent
        ? `/i/${initialEvent.slug}`
        : null;

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Studio Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/invitations"
            aria-label="Back to invitations"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              {isEditing ? 'Invitation Studio' : 'Create New Invitation'}
            </h1>
            <p className="text-xs text-muted-foreground">
              Design in real time and publish a shareable digital card with QR passes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {publicUrl && initialEvent && (
            <>
              <CopyButton value={publicUrl} label="Copy Share URL" />
              <Link
                href={`/i/${initialEvent.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted min-h-8"
              >
                Open Live Page
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => handleSave('DRAFT')}
          >
            <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Save Draft
          </Button>
          <Button
            type="button"
            disabled={saving}
            onClick={() => handleSave('PUBLISHED')}
          >
            <Send className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Publish Live'}
          </Button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-8 xl:grid-cols-12 items-start">
        {/* Editor Pane */}
        <section
          aria-label="Invitation configuration"
          className="xl:col-span-5 rounded-2xl border border-border bg-card shadow-xs overflow-hidden"
        >
          <div
            role="tablist"
            aria-label="Studio editor sections"
            className="grid grid-cols-4 border-b border-border bg-muted/40 p-1 gap-1"
          >
            {[
              { id: 'details', label: 'Details' },
              { id: 'design', label: 'Theme' },
              { id: 'program', label: 'Program' },
              { id: 'security', label: 'RSVP' },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id as StudioTab)}
                  className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
            {activeTab === 'details' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="studio-title">Event Title</Label>
                  <Input
                    id="studio-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Aria & Liam — Autumn Conservatory Wedding"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-type">Event Category</Label>
                    <select
                      id="studio-type"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventType)}
                      className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                    >
                      {EVENT_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-hosts">Host / Organizer</Label>
                    <Input
                      id="studio-hosts"
                      value={hostNames}
                      onChange={(e) => setHostNames(e.target.value)}
                      placeholder="Hosted by..."
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-subtitle">Subtitle</Label>
                  <Input
                    id="studio-subtitle"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-desc">Invitation Message</Label>
                  <textarea
                    id="studio-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background p-2.5 text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-starts">Date &amp; Time</Label>
                    <Input
                      id="studio-starts"
                      type="datetime-local"
                      value={startsAt}
                      onChange={(e) => setStartsAt(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-tz">Timezone</Label>
                    <Input
                      id="studio-tz"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="America/New_York"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-venue">Venue Name</Label>
                  <Input
                    id="studio-venue"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-address">Venue Address</Label>
                  <Input
                    id="studio-address"
                    value={venueAddress}
                    onChange={(e) => setVenueAddress(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-map">Map Directions URL (https://)</Label>
                  <Input
                    id="studio-map"
                    type="url"
                    value={venueMapUrl}
                    onChange={(e) => setVenueMapUrl(e.target.value)}
                    placeholder="https://maps.google.com/?q=..."
                  />
                </div>

                <label className="flex items-center gap-2.5 text-sm font-medium pt-1">
                  <input
                    type="checkbox"
                    checked={isVirtual}
                    onChange={(e) => setIsVirtual(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Include Virtual / Hybrid Livestream Link
                </label>

                {isVirtual && (
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-stream">Virtual Meeting / Stream URL</Label>
                    <Input
                      id="studio-stream"
                      type="url"
                      value={virtualMeetingUrl}
                      onChange={(e) => setVirtualMeetingUrl(e.target.value)}
                      placeholder="https://stream.invitara.app/..."
                    />
                  </div>
                )}
              </div>
            )}

            {activeTab === 'design' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Palette className="h-4 w-4 text-primary" aria-hidden="true" />
                    Curated Editorial Themes
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(Object.keys(INVITATION_THEMES) as InvitationThemeId[]).map(
                      (id) => {
                        const t = INVITATION_THEMES[id];
                        const active = themeId === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setThemeId(id)}
                            className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                              active
                                ? 'border-primary ring-2 ring-primary/25 bg-accent/40'
                                : 'border-border hover:bg-muted/50'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="h-4 w-4 rounded-full border border-black/10 shrink-0"
                                style={{ backgroundColor: t.swatchColor }}
                              />
                              <span className="text-sm font-semibold">{t.name}</span>
                            </div>
                            <p className="text-[11px] text-muted-foreground mt-1">
                              {t.tagline}
                            </p>
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-font">Typography Pairing</Label>
                  <select
                    id="studio-font"
                    value={fontStyle}
                    onChange={(e) =>
                      setFontStyle(e.target.value as 'editorial' | 'modern')
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                  >
                    <option value="editorial">Editorial Serif (Cormorant + Sans)</option>
                    <option value="modern">Modern Geometric Sans</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-cover">Cover Photo URL (optional https://)</Label>
                  <Input
                    id="studio-cover"
                    type="url"
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-dress">Dress Code</Label>
                  <Input
                    id="studio-dress"
                    value={dressCode}
                    onChange={(e) => setDressCode(e.target.value)}
                  />
                </div>

                <div className="space-y-2.5 pt-1">
                  <label className="flex items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={envelopeReveal}
                      onChange={(e) => setEnvelopeReveal(e.target.checked)}
                      className="h-4 w-4 rounded"
                    />
                    Enable Envelope / Seal Reveal on public card
                  </label>
                  <label className="flex items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={showCountdown}
                      onChange={(e) => setShowCountdown(e.target.checked)}
                      className="h-4 w-4 rounded"
                    />
                    Show live countdown strip
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'program' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Schedule Timeline</h2>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() =>
                        setScheduleItems((prev) => [
                          ...prev,
                          { time: '8:00 PM', title: '', location: '' },
                        ])
                      }
                    >
                      <Plus className="mr-1 h-3 w-3" aria-hidden="true" />
                      Add Moment
                    </Button>
                  </div>
                  {scheduleItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border p-3 space-y-2 bg-background/50"
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          value={item.time}
                          onChange={(e) => {
                            const next = [...scheduleItems];
                            next[idx] = { ...item, time: e.target.value };
                            setScheduleItems(next);
                          }}
                          placeholder="Time"
                          className="w-28"
                        />
                        <Input
                          value={item.title}
                          onChange={(e) => {
                            const next = [...scheduleItems];
                            next[idx] = { ...item, title: e.target.value };
                            setScheduleItems(next);
                          }}
                          placeholder="Moment title"
                        />
                        <button
                          type="button"
                          aria-label="Remove schedule item"
                          onClick={() =>
                            setScheduleItems((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          className="p-2 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <Input
                        value={item.location ?? ''}
                        onChange={(e) => {
                          const next = [...scheduleItems];
                          next[idx] = { ...item, location: e.target.value };
                          setScheduleItems(next);
                        }}
                        placeholder="Location / Room (optional)"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-3 pt-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Guest FAQs</h2>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() =>
                        setFaqItems((prev) => [
                          ...prev,
                          { question: '', answer: '' },
                        ])
                      }
                    >
                      <Plus className="mr-1 h-3 w-3" aria-hidden="true" />
                      Add FAQ
                    </Button>
                  </div>
                  {faqItems.map((faq, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border p-3 space-y-2 bg-background/50"
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...faqItems];
                            next[idx] = { ...faq, question: e.target.value };
                            setFaqItems(next);
                          }}
                          placeholder="Question"
                        />
                        <button
                          type="button"
                          aria-label="Remove FAQ item"
                          onClick={() =>
                            setFaqItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-2 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const next = [...faqItems];
                          next[idx] = { ...faq, answer: e.target.value };
                          setFaqItems(next);
                        }}
                        placeholder="Answer"
                        className="w-full rounded-lg border border-input bg-background p-2 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="studio-capacity">
                    Max Headcount Capacity (auto-waitlists when full)
                  </Label>
                  <Input
                    id="studio-capacity"
                    type="number"
                    min={1}
                    value={maxCapacity}
                    onChange={(e) => setMaxCapacity(e.target.value)}
                    placeholder="Unlimited"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={allowPlusOnes}
                    onChange={(e) => setAllowPlusOnes(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Allow guests to bring +1 companions
                </label>

                <label className="flex items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={collectDietary}
                    onChange={(e) => setCollectDietary(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Collect dietary requirements &amp; allergies
                </label>

                <div className="rounded-xl border border-border p-4 space-y-3 bg-muted/30">
                  <label className="flex items-center gap-2.5 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={isPasswordProtected}
                      onChange={(e) => setIsPasswordProtected(e.target.checked)}
                      className="h-4 w-4 rounded"
                    />
                    <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
                    Require Access PIN before viewing venue details
                  </label>
                  {isPasswordProtected && (
                    <div className="space-y-1.5">
                      <Label htmlFor="studio-pin">
                        {initialEvent?.hasAccessPin
                          ? 'Update Access PIN (leave blank to keep current)'
                          : 'Set 4–12 Character Access PIN'}
                      </Label>
                      <Input
                        id="studio-pin"
                        type="password"
                        value={accessPin}
                        onChange={(e) => setAccessPin(e.target.value)}
                        placeholder="e.g. 2027"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Live Responsive Preview Pane */}
        <section aria-label="Live invitation preview" className="xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Live Guest Preview
            </div>
            <div className="inline-flex rounded-lg border border-border bg-card p-0.5 gap-0.5">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                aria-pressed={previewDevice === 'desktop'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  previewDevice === 'desktop'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                aria-pressed={previewDevice === 'mobile'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  previewDevice === 'mobile'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                Mobile
              </button>
            </div>
          </div>

          <div
            className={`mx-auto transition-all ${
              previewDevice === 'mobile' ? 'max-w-[390px]' : 'w-full'
            }`}
          >
            <InvitationCardPreview
              data={{
                title,
                subtitle,
                description,
                hostNames,
                eventType,
                startsAt: startsAt ? new Date(startsAt).toISOString() : undefined,
                timezone,
                venueName,
                venueAddress,
                venueMapUrl: venueMapUrl || null,
                isVirtual,
                virtualMeetingUrl: virtualMeetingUrl || null,
                coverImageUrl: coverImageUrl || null,
                themeId,
                dressCode,
                scheduleItems,
                faqItems,
                designConfig: {
                  envelopeReveal: false,
                  fontStyle,
                  showCountdown,
                },
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

