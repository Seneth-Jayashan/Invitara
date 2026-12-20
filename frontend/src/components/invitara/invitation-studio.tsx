'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  Lock,
  Monitor,
  Music,
  Palette,
  Pause,
  Play,
  Plus,
  Redo2,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import { musicPlayer, MUSIC_LIBRARY } from '@/lib/invitara/music';
import {
  getTemplateById,
  INVITATION_TEMPLATES,
  type OpeningStyle,
  type TemplateCategory,
} from '@/lib/invitara/templates';
import type {
  EventStatus,
  EventType,
  FaqItem,
  InvitaraEvent,
  ScheduleItem,
  SectionConfigItem,
} from '@/lib/invitara/types';
import { InvitationCardPreview } from './invitation-card-preview';
import { CopyButton } from './copy-button';
import { useToast } from './toast-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface InvitationStudioProps {
  initialEvent?: InvitaraEvent | null;
  initialTemplateId?: string | null;
}

interface StudioSnapshot {
  title: string;
  subtitle: string;
  hostNames: string;
  description: string;
  storyTitle: string;
  storyBody: string;
  eventType: EventType;
  startsAt: string;
  timezone: string;
  venueName: string;
  venueAddress: string;
  venueMapUrl: string;
  isVirtual: boolean;
  virtualMeetingUrl: string;
  coverImageUrl: string;
  dressCode: string;
  themeId: string;
  openingStyle: string;
  musicTrackId: string;
  accentColor: string;
  envelopeReveal: boolean;
  fontStyle: 'editorial' | 'modern';
  showCountdown: boolean;
  sectionsConfig: SectionConfigItem[];
  scheduleItems: ScheduleItem[];
  faqItems: FaqItem[];
  whatsappTemplate: string;
  maxCapacity: string;
  allowPlusOnes: boolean;
  requireApproval: boolean;
  collectDietary: boolean;
  seatingPublished: boolean;
}

const DEFAULT_SECTIONS: SectionConfigItem[] = [
  { id: 'story', label: 'Our Story & Message', enabled: true },
  { id: 'events', label: 'Events & Functions', enabled: true },
  { id: 'venue', label: 'Venue & Google Maps', enabled: true },
  { id: 'gallery', label: 'Photo Gallery', enabled: true },
  { id: 'seating', label: 'Find Your Table', enabled: true },
  { id: 'faq', label: 'Guest Details & FAQs', enabled: true },
];

const SCHEDULE_ICONS = ['Poruwa', 'Rings', 'Champagne', 'Music', 'Cake', 'Briefcase', 'Sparkles'];

function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) {
    const d = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 16);
}

function buildInitialSnapshot(
  initialEvent?: InvitaraEvent | null,
  templateId?: string | null,
): StudioSnapshot {
  const tpl = getTemplateById(initialEvent?.themeId ?? templateId ?? 'ariya-pearl');
  return {
    title: initialEvent?.title ?? tpl.defaultTitle,
    subtitle: initialEvent?.subtitle ?? tpl.defaultSubtitle,
    hostNames: initialEvent?.hostNames ?? tpl.defaultHosts,
    description:
      initialEvent?.description ??
      'We are delighted to invite you to celebrate with us. View the schedule, venue map, and RSVP below.',
    storyTitle: initialEvent?.storyTitle ?? 'Our Story',
    storyBody:
      initialEvent?.storyBody ??
      'Every milestone is sweeter when shared with the people who mean the most to us.',
    eventType: initialEvent?.eventType ?? tpl.eventType,
    startsAt: toLocalDateTimeInput(initialEvent?.startsAt),
    timezone: initialEvent?.timezone ?? 'Asia/Colombo',
    venueName: initialEvent?.venueName ?? tpl.defaultVenue,
    venueAddress: initialEvent?.venueAddress ?? tpl.defaultAddress,
    venueMapUrl: initialEvent?.venueMapUrl ?? 'https://maps.google.com',
    isVirtual: initialEvent?.isVirtual ?? false,
    virtualMeetingUrl: initialEvent?.virtualMeetingUrl ?? '',
    coverImageUrl: initialEvent?.coverImageUrl ?? '',
    dressCode: initialEvent?.dressCode ?? tpl.defaultDressCode,
    themeId: initialEvent?.themeId ?? tpl.id,
    openingStyle: initialEvent?.openingStyle ?? tpl.openingStyle,
    musicTrackId: initialEvent?.musicTrackId ?? tpl.musicTrackId,
    accentColor: initialEvent?.designConfig?.accentColor ?? tpl.accentColor,
    envelopeReveal: initialEvent?.designConfig?.envelopeReveal ?? true,
    fontStyle: initialEvent?.designConfig?.fontStyle ?? tpl.fontStyle,
    showCountdown: initialEvent?.designConfig?.showCountdown ?? true,
    sectionsConfig: initialEvent?.sectionsConfig?.length
      ? initialEvent.sectionsConfig
      : DEFAULT_SECTIONS,
    scheduleItems: initialEvent?.scheduleItems?.length
      ? initialEvent.scheduleItems
      : tpl.defaultSchedule,
    faqItems: initialEvent?.faqItems?.length
      ? initialEvent.faqItems
      : [
          {
            question: 'Can I update my RSVP or dietary preference after submitting?',
            answer:
              'Yes — reopen your personal link anytime and update your party details.',
          },
        ],
    whatsappTemplate:
      initialEvent?.whatsappTemplate ??
      'Dear {salutation}, you are warmly invited to {title} on {date}! Open your personal invitation here: {link}',
    maxCapacity: initialEvent?.maxCapacity ? String(initialEvent.maxCapacity) : '160',
    allowPlusOnes: initialEvent?.allowPlusOnes ?? true,
    requireApproval: initialEvent?.requireApproval ?? false,
    collectDietary: initialEvent?.collectDietary ?? true,
    seatingPublished: initialEvent?.seatingPublished ?? false,
  };
}

export function InvitationStudio({
  initialEvent,
  initialTemplateId,
}: InvitationStudioProps) {
  const router = useRouter();
  const { notify } = useToast();
  const isEditing = Boolean(initialEvent?.id);

  const [activeTab, setActiveTab] = useState<
    'design' | 'events' | 'sections' | 'rsvp'
  >('design');
  const [templateCat, setTemplateCat] = useState<TemplateCategory>('ALL');
  const [previewDevice, setPreviewDevice] = useState<'phone' | 'desktop'>('phone');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<EventStatus>(
    initialEvent?.status ?? 'PUBLISHED',
  );
  const [playingTrack, setPlayingTrack] = useState<string | null>(null);
  const [isPasswordProtected, setIsPasswordProtected] = useState(
    initialEvent?.isPasswordProtected ?? false,
  );
  const [accessPin, setAccessPin] = useState('');

  const [history, setHistory] = useState<StudioSnapshot[]>(() => [
    buildInitialSnapshot(initialEvent, initialTemplateId),
  ]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const state = history[historyIdx];

  useEffect(() => {
    return () => musicPlayer.stop();
  }, []);

  const updateState = (patch: Partial<StudioSnapshot>) => {
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIdx + 1);
      const next = { ...sliced[sliced.length - 1], ...patch };
      return [...sliced.slice(-24), next];
    });
    setHistoryIdx((prev) => Math.min(prev + 1, 24));
  };

  const canUndo = historyIdx > 0;
  const canRedo = historyIdx < history.length - 1;

  const applyTemplate = (tplId: string) => {
    const tpl = getTemplateById(tplId);
    updateState({
      themeId: tpl.id,
      openingStyle: tpl.openingStyle,
      accentColor: tpl.accentColor,
      fontStyle: tpl.fontStyle,
      musicTrackId: tpl.musicTrackId,
      eventType: tpl.eventType,
    });
    notify({
      tone: 'info',
      title: `Applied "${tpl.name}" template`,
      description: 'Colors, typography, opening seal & music updated.',
    });
  };

  const togglePlayTrack = (trackId: string) => {
    if (playingTrack === trackId) {
      musicPlayer.stop();
      setPlayingTrack(null);
    } else {
      musicPlayer.play(trackId, () => setPlayingTrack(null));
      setPlayingTrack(trackId);
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= state.sectionsConfig.length) return;
    const next = [...state.sectionsConfig];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateState({ sectionsConfig: next });
  };

  const handleSave = async (targetStatus?: EventStatus) => {
    if (!state.title.trim()) {
      notify({ tone: 'error', title: 'Event title is required' });
      return;
    }

    setSaving(true);
    const nextStatus = targetStatus ?? status;
    const payload = {
      title: state.title.trim(),
      subtitle: state.subtitle.trim() || null,
      hostNames: state.hostNames.trim() || null,
      description: state.description.trim() || null,
      storyTitle: state.storyTitle.trim() || null,
      storyBody: state.storyBody.trim() || null,
      eventType: state.eventType,
      status: nextStatus,
      startsAt: state.startsAt
        ? new Date(state.startsAt).toISOString()
        : new Date().toISOString(),
      timezone: state.timezone.trim() || 'UTC',
      venueName: state.venueName.trim() || null,
      venueAddress: state.venueAddress.trim() || null,
      venueMapUrl: state.venueMapUrl.trim() || null,
      isVirtual: state.isVirtual,
      virtualMeetingUrl: state.virtualMeetingUrl.trim() || null,
      coverImageUrl: state.coverImageUrl.trim() || null,
      dressCode: state.dressCode.trim() || null,
      themeId: state.themeId,
      openingStyle: state.openingStyle,
      musicTrackId: state.musicTrackId || null,
      designConfig: {
        accentColor: state.accentColor,
        envelopeReveal: state.envelopeReveal,
        fontStyle: state.fontStyle,
        showCountdown: state.showCountdown,
      },
      sectionsConfig: state.sectionsConfig,
      scheduleItems: state.scheduleItems.filter((s) => s.title.trim()),
      faqItems: state.faqItems.filter((f) => f.question.trim() && f.answer.trim()),
      whatsappTemplate: state.whatsappTemplate,
      maxCapacity: state.maxCapacity ? Number(state.maxCapacity) : null,
      allowPlusOnes: state.allowPlusOnes,
      requireApproval: state.requireApproval,
      collectDietary: state.collectDietary,
      seatingPublished: state.seatingPublished,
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
              ? 'Updated for all guests!'
              : 'Draft saved',
          description: 'Same share link now reflects your changes.',
        });
      } else {
        const created = await invitaraApi.createEvent(payload);
        notify({
          tone: 'success',
          title: 'Invitation created!',
          description: 'Now you can share guest links and manage seating.',
        });
        router.push(`/dashboard/invitations/${created.id}`);
      }
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Save failed',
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

  const filteredTemplates = INVITATION_TEMPLATES.filter((t) =>
    templateCat === 'ALL' ? true : t.category === templateCat,
  );

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Studio Top Bar matching reference Image 2 */}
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
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
                Invitation Editor
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[10px] font-semibold">
                <Check className="h-3 w-3" aria-hidden="true" />
                Live Sync
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              {state.title || 'Untitled Invitation'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canUndo}
            onClick={() => setHistoryIdx((i) => Math.max(0, i - 1))}
            aria-label="Undo edit"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canRedo}
            onClick={() =>
              setHistoryIdx((i) => Math.min(history.length - 1, i + 1))
            }
            aria-label="Redo edit"
          >
            <Redo2 className="h-4 w-4" aria-hidden="true" />
          </Button>

          {publicUrl && initialEvent && (
            <>
              <CopyButton value={publicUrl} label="Copy Link" />
              <Link
                href={`/i/${initialEvent.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted min-h-8"
              >
                Open Live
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
            {saving ? 'Updating...' : 'Publish & Update All'}
          </Button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-8 xl:grid-cols-12 items-start">
        {/* Left Editor Panel */}
        <section className="xl:col-span-6 rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          <div
            role="tablist"
            aria-label="Editor tabs"
            className="grid grid-cols-4 border-b border-border bg-muted/40 p-1 gap-1"
          >
            {[
              { id: 'design', label: 'Design & Music' },
              { id: 'events', label: 'Functions & Venue' },
              { id: 'sections', label: 'Sections & Story' },
              { id: 'rsvp', label: 'RSVP & Security' },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() =>
                    setActiveTab(tab.id as 'design' | 'events' | 'sections' | 'rsvp')
                  }
                  className={`rounded-xl py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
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

          <div className="p-5 space-y-6 max-h-[76vh] overflow-y-auto">
            {activeTab === 'design' && (
              <div className="space-y-6">
                {/* Template Gallery Picker */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Palette className="h-4 w-4 text-primary" aria-hidden="true" />
                      Choose Template Design
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {(['ALL', 'WEDDING', 'BIRTHDAY', 'PARTIES', 'CORPORATE'] as const).map(
                        (cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setTemplateCat(cat)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                              templateCat === cat
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground hover:text-foreground'
                            }`}
                          >
                            {cat}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {filteredTemplates.map((tpl) => {
                      const active = state.themeId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => applyTemplate(tpl.id)}
                          className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                            active
                              ? 'border-primary ring-2 ring-primary/25 bg-accent/50'
                              : 'border-border hover:bg-muted/40'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-base" aria-hidden="true">
                                {tpl.sealEmoji}
                              </span>
                              <span className="text-sm font-semibold">{tpl.name}</span>
                            </div>
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: tpl.accentColor }}
                            />
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-1 line-clamp-1">
                            {tpl.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Colors, Fonts & Opening Animation */}
                <div className="grid gap-4 sm:grid-cols-3 pt-4 border-t border-border">
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-accent">Accent Color</Label>
                    <div className="flex items-center gap-2">
                      <input
                        id="studio-accent"
                        type="color"
                        value={state.accentColor}
                        onChange={(e) =>
                          updateState({ accentColor: e.target.value })
                        }
                        className="h-9 w-12 rounded-lg border border-input bg-background p-1 cursor-pointer"
                      />
                      <code className="text-xs font-mono">{state.accentColor}</code>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="studio-font">Font Style</Label>
                    <select
                      id="studio-font"
                      value={state.fontStyle}
                      onChange={(e) =>
                        updateState({
                          fontStyle: e.target.value as 'editorial' | 'modern',
                        })
                      }
                      className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                    >
                      <option value="editorial">Editorial Serif</option>
                      <option value="modern">Modern Sans</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="studio-opening">Opening Seal / Effect</Label>
                    <select
                      id="studio-opening"
                      value={state.openingStyle}
                      onChange={(e) =>
                        updateState({
                          openingStyle: e.target.value as OpeningStyle,
                        })
                      }
                      className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                    >
                      <option value="pearl-seal">Pearl Seal</option>
                      <option value="wax-seal">Wax Seal</option>
                      <option value="envelope">Ring Envelope</option>
                      <option value="gift-box">Gift Box Ribbon</option>
                      <option value="snow-globe">Shake Snow Globe</option>
                      <option value="cracker">Pull Party Cracker</option>
                      <option value="lanyard">VIP Lanyard Pass</option>
                      <option value="poster">Poster Reveal</option>
                    </select>
                  </div>
                </div>

                {/* Background Music — Play before you pick */}
                <div className="space-y-2.5 pt-4 border-t border-border">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Music className="h-4 w-4 text-primary" aria-hidden="true" />
                    Background Music (Play Before You Pick)
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {MUSIC_LIBRARY.map((track) => {
                      const selected = state.musicTrackId === track.id;
                      const isPlaying = playingTrack === track.id;
                      return (
                        <div
                          key={track.id}
                          className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 ${
                            selected
                              ? 'border-primary bg-accent/40'
                              : 'border-border'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => updateState({ musicTrackId: track.id })}
                            className="text-left flex-1 min-w-0 cursor-pointer"
                          >
                            <p className="text-xs font-semibold truncate">
                              {track.title}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {track.mood}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePlayTrack(track.id)}
                            aria-label={
                              isPlaying
                                ? `Pause ${track.title}`
                                : `Preview ${track.title}`
                            }
                            className="h-8 w-8 rounded-full border border-border bg-card inline-flex items-center justify-center hover:bg-muted cursor-pointer shrink-0"
                          >
                            {isPlaying ? (
                              <Pause className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            ) : (
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap gap-5 pt-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={state.envelopeReveal}
                      onChange={(e) =>
                        updateState({ envelopeReveal: e.target.checked })
                      }
                      className="h-4 w-4 rounded"
                    />
                    Interactive Seal / Envelope Opening
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={state.showCountdown}
                      onChange={(e) =>
                        updateState({ showCountdown: e.target.checked })
                      }
                      className="h-4 w-4 rounded"
                    />
                    Live Countdown Timer
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'events' && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-title">Invitation Title</Label>
                    <Input
                      id="studio-title"
                      value={state.title}
                      onChange={(e) => updateState({ title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-hosts">Hosts / Couple / Brand</Label>
                    <Input
                      id="studio-hosts"
                      value={state.hostNames}
                      onChange={(e) => updateState({ hostNames: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-sub">Subtitle</Label>
                  <Input
                    id="studio-sub"
                    value={state.subtitle}
                    onChange={(e) => updateState({ subtitle: e.target.value })}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-date">Main Date &amp; Time</Label>
                    <Input
                      id="studio-date"
                      type="datetime-local"
                      value={state.startsAt}
                      onChange={(e) => updateState({ startsAt: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-dress">Dress Code</Label>
                    <Input
                      id="studio-dress"
                      value={state.dressCode}
                      onChange={(e) => updateState({ dressCode: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-venue">Venue Name</Label>
                    <Input
                      id="studio-venue"
                      value={state.venueName}
                      onChange={(e) => updateState({ venueName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-map">Google Maps URL</Label>
                    <Input
                      id="studio-map"
                      type="url"
                      value={state.venueMapUrl}
                      onChange={(e) => updateState({ venueMapUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-addr">Venue Address</Label>
                  <Input
                    id="studio-addr"
                    value={state.venueAddress}
                    onChange={(e) => updateState({ venueAddress: e.target.value })}
                  />
                </div>

                {/* Multi-Function / Sub-Events Schedule Builder */}
                <div className="space-y-3 pt-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">
                      Function Events &amp; Timeline
                    </h2>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() =>
                        updateState({
                          scheduleItems: [
                            ...state.scheduleItems,
                            {
                              time: '8:00 PM',
                              title: 'New Function',
                              location: state.venueName,
                              icon: 'Sparkles',
                              functionTag: 'Reception',
                            },
                          ],
                        })
                      }
                    >
                      <Plus className="mr-1 h-3 w-3" aria-hidden="true" />
                      Add Function
                    </Button>
                  </div>

                  {state.scheduleItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border p-3.5 space-y-2.5 bg-background/60"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          Event {idx + 1}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove Event ${idx + 1}`}
                          onClick={() =>
                            updateState({
                              scheduleItems: state.scheduleItems.filter(
                                (_, i) => i !== idx,
                              ),
                            })
                          }
                          className="text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <Input
                          value={item.title}
                          onChange={(e) => {
                            const next = [...state.scheduleItems];
                            next[idx] = { ...item, title: e.target.value };
                            updateState({ scheduleItems: next });
                          }}
                          placeholder="Title"
                          className="col-span-2"
                        />
                        <Input
                          value={item.time}
                          onChange={(e) => {
                            const next = [...state.scheduleItems];
                            next[idx] = { ...item, time: e.target.value };
                            updateState({ scheduleItems: next });
                          }}
                          placeholder="5:30 PM"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <Input
                          value={item.location ?? ''}
                          onChange={(e) => {
                            const next = [...state.scheduleItems];
                            next[idx] = { ...item, location: e.target.value };
                            updateState({ scheduleItems: next });
                          }}
                          placeholder="Venue / Room"
                        />
                        <select
                          value={item.icon ?? 'Sparkles'}
                          onChange={(e) => {
                            const next = [...state.scheduleItems];
                            next[idx] = { ...item, icon: e.target.value };
                            updateState({ scheduleItems: next });
                          }}
                          className="h-9 rounded-lg border border-input bg-background px-2 text-xs"
                        >
                          {SCHEDULE_ICONS.map((ic) => (
                            <option key={ic} value={ic}>
                              {ic}
                            </option>
                          ))}
                        </select>
                        <Input
                          value={item.functionTag ?? ''}
                          onChange={(e) => {
                            const next = [...state.scheduleItems];
                            next[idx] = { ...item, functionTag: e.target.value };
                            updateState({ scheduleItems: next });
                          }}
                          placeholder="Wedding / Party"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'sections' && (
              <div className="space-y-6">
                {/* Show, Hide & Reorder Sections */}
                <div className="space-y-2.5">
                  <h2 className="text-sm font-semibold">
                    Show, Hide &amp; Reorder Sections
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Switch sections on/off or reorder how guests scroll through your invitation.
                  </p>
                  <div className="space-y-2">
                    {state.sectionsConfig.map((sec, idx) => (
                      <div
                        key={sec.id}
                        className="rounded-xl border border-border px-3.5 py-2.5 flex items-center justify-between gap-3 bg-background/60"
                      >
                        <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={sec.enabled}
                            onChange={(e) => {
                              const next = [...state.sectionsConfig];
                              next[idx] = { ...sec, enabled: e.target.checked };
                              updateState({ sectionsConfig: next });
                            }}
                            className="h-4 w-4 rounded"
                          />
                          <span>{sec.label}</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, -1)}
                            aria-label={`Move ${sec.label} up`}
                            className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === state.sectionsConfig.length - 1}
                            onClick={() => moveSection(idx, 1)}
                            aria-label={`Move ${sec.label} down`}
                            className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-border">
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-story-title">Story Heading</Label>
                    <Input
                      id="studio-story-title"
                      value={state.storyTitle}
                      onChange={(e) => updateState({ storyTitle: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-story-body">Our Story / Welcome Note</Label>
                    <textarea
                      id="studio-story-body"
                      rows={3}
                      value={state.storyBody}
                      onChange={(e) => updateState({ storyBody: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background p-2.5 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-cover">Cover Photo URL (https://)</Label>
                    <Input
                      id="studio-cover"
                      type="url"
                      value={state.coverImageUrl}
                      onChange={(e) => updateState({ coverImageUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'rsvp' && (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="studio-wa">
                    WhatsApp Personalized Message Template
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Supports variables: <code>{'{salutation}'}</code>,{' '}
                    <code>{'{title}'}</code>, <code>{'{date}'}</code>,{' '}
                    <code>{'{link}'}</code>
                  </p>
                  <textarea
                    id="studio-wa"
                    rows={3}
                    value={state.whatsappTemplate}
                    onChange={(e) =>
                      updateState({ whatsappTemplate: e.target.value })
                    }
                    className="w-full rounded-lg border border-input bg-background p-2.5 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-cap">Max Capacity (Auto-Waitlist)</Label>
                  <Input
                    id="studio-cap"
                    type="number"
                    min={1}
                    value={state.maxCapacity}
                    onChange={(e) => updateState({ maxCapacity: e.target.value })}
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="flex items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={state.allowPlusOnes}
                      onChange={(e) =>
                        updateState({ allowPlusOnes: e.target.checked })
                      }
                      className="h-4 w-4 rounded"
                    />
                    Allow guests to confirm +1 companions
                  </label>
                  <label className="flex items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={state.requireApproval}
                      onChange={(e) =>
                        updateState({ requireApproval: e.target.checked })
                      }
                      className="h-4 w-4 rounded"
                    />
                    Require host approval for new public RSVPs
                  </label>
                  <label className="flex items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={state.seatingPublished}
                      onChange={(e) =>
                        updateState({ seatingPublished: e.target.checked })
                      }
                      className="h-4 w-4 rounded"
                    />
                    Publish &ldquo;Find Your Table&rdquo; seat search on live invite
                  </label>
                </div>

                <div className="rounded-xl border border-border p-4 space-y-3 bg-muted/30">
                  <label className="flex items-center gap-2.5 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={isPasswordProtected}
                      onChange={(e) => setIsPasswordProtected(e.target.checked)}
                      className="h-4 w-4 rounded"
                    />
                    <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
                    Require Access PIN before guests can view details
                  </label>
                  {isPasswordProtected && (
                    <Input
                      type="password"
                      value={accessPin}
                      onChange={(e) => setAccessPin(e.target.value)}
                      placeholder="Set 4–12 character PIN"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Live Preview Pane */}
        <section className="xl:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Live Preview · Updates Instantly
            </div>
            <div className="inline-flex rounded-xl border border-border bg-card p-1 gap-1">
              <button
                type="button"
                onClick={() => setPreviewDevice('phone')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  previewDevice === 'phone'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                Phone
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  previewDevice === 'desktop'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                Full Card
              </button>
            </div>
          </div>

          <InvitationCardPreview
            phoneFrame={previewDevice === 'phone'}
            data={{
              title: state.title,
              subtitle: state.subtitle,
              description: state.description,
              storyTitle: state.storyTitle,
              storyBody: state.storyBody,
              hostNames: state.hostNames,
              eventType: state.eventType,
              startsAt: state.startsAt
                ? new Date(state.startsAt).toISOString()
                : undefined,
              timezone: state.timezone,
              venueName: state.venueName,
              venueAddress: state.venueAddress,
              venueMapUrl: state.venueMapUrl || null,
              isVirtual: state.isVirtual,
              virtualMeetingUrl: state.virtualMeetingUrl || null,
              coverImageUrl: state.coverImageUrl || null,
              themeId: state.themeId,
              openingStyle: state.openingStyle,
              musicTrackId: state.musicTrackId,
              dressCode: state.dressCode,
              sectionsConfig: state.sectionsConfig,
              scheduleItems: state.scheduleItems,
              faqItems: state.faqItems,
              designConfig: {
                accentColor: state.accentColor,
                envelopeReveal: false,
                fontStyle: state.fontStyle,
                showCountdown: state.showCountdown,
              },
            }}
          />
        </section>
      </div>
    </div>
  );
}
