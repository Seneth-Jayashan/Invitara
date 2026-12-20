'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Armchair,
  ArrowRight,
  CalendarCheck2,
  ClipboardList,
  Edit3,
  HeartHandshake,
  Image as ImageIcon,
  LayoutGrid,
  MapPin,
  Music,
  QrCode,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { setDemoCookie } from '@/lib/invitara/api';
import {
  INVITATION_TEMPLATES,
  type TemplateCategory,
} from '@/lib/invitara/templates';
import { TemplateCardVisual } from '@/components/invitara/template-card-visual';

const PLATFORM_FEATURES = [
  {
    icon: LayoutGrid,
    title: 'Every template',
    desc: 'Any design for your occasion—Wedding, Birthday, Party, or Corporate—personalized online.',
  },
  {
    icon: Send,
    title: 'A link for each guest',
    desc: 'Their name and salutation on the WhatsApp preview, and directly on their invitation.',
  },
  {
    icon: CalendarCheck2,
    title: 'Live RSVP',
    desc: 'Attending, tentative, or declined with head counts, approval queue, and instant alerts.',
  },
  {
    icon: Armchair,
    title: 'Table arrangement',
    desc: 'Drag round, square, or head tables into place. Guests search their name to find their seat.',
  },
  {
    icon: MapPin,
    title: 'Every event, mapped',
    desc: 'Multiple functions, times, venues, Google Maps links, and one-tap Add to Calendar.',
  },
  {
    icon: ImageIcon,
    title: 'Photos and story',
    desc: 'Your story, moderated guest photo gallery, and a real-time countdown.',
  },
  {
    icon: Music,
    title: 'Background music',
    desc: 'Pick a song from our built-in music library and preview it before you choose.',
  },
  {
    icon: Edit3,
    title: 'Edit anytime',
    desc: 'Change a time, venue, or section after sending. The same link updates for all guests.',
  },
  {
    icon: QrCode,
    title: 'QR code and sign',
    desc: 'Signed entry QR passes plus a printable QR welcome sign for your entrance.',
  },
  {
    icon: ClipboardList,
    title: 'Planning tools',
    desc: 'Checklist, budget & deposits, vendor directory, and liquor bottle calculator.',
  },
  {
    icon: Users,
    title: 'Co-planners',
    desc: 'Give family or team members view or edit access, feature by feature.',
  },
  {
    icon: HeartHandshake,
    title: 'Full personalization',
    desc: 'Interactive wax seals, pearl envelopes, snow globes, lanyards, and gift boxes.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [category, setCategory] = useState<TemplateCategory>('ALL');

  const showcased = INVITATION_TEMPLATES.filter((t) =>
    category === 'ALL' ? true : t.category === category,
  ).slice(0, 6);

  const openStudio = (templateId?: string) => {
    setDemoCookie(true);
    router.push(
      templateId
        ? `/dashboard/invitations/new?template=${templateId}`
        : '/dashboard',
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-xl bg-primary text-primary-foreground inline-flex items-center justify-center font-display text-lg font-bold shadow-xs">
              I
            </span>
            <span className="text-lg font-bold tracking-tight">Invitara</span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground"
          >
            <Link href="/templates" className="hover:text-foreground">
              Templates
            </Link>
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <Link
              href="/i/sanduni-ravindu-wedding?token=tok_kasun_vip"
              className="hover:text-foreground"
            >
              Live Wedding Demo
            </Link>
            <Link href="/i/amaya-turns-five" className="hover:text-foreground">
              Birthday Demo
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              Sign in
            </Link>
            <button
              type="button"
              onClick={() => openStudio()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-sm cursor-pointer"
            >
              Open Studio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-12 text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold text-primary shadow-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Digital Invitations · Live RSVP · Table Seating · Planning Suite
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05] max-w-4xl mx-auto">
            Design your invitation online, invite every guest personally, and plan the whole day in one place.
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Weddings, birthdays, holiday parties, and corporate summits—with interactive wax seals, WhatsApp links, drag-and-drop seating charts, QR door passes, and live editing after sending.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openStudio()}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-md cursor-pointer"
            >
              Start Creating Online
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-7 py-3.5 text-sm font-semibold hover:bg-muted"
            >
              Browse All {INVITATION_TEMPLATES.length} Templates
            </Link>
          </div>
        </section>

        {/* Template Category Showcase */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-7">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {(
              [
                { id: 'ALL', label: `All designs (${INVITATION_TEMPLATES.length})` },
                { id: 'WEDDING', label: 'Wedding' },
                { id: 'BIRTHDAY', label: 'Birthday' },
                { id: 'PARTIES', label: 'Parties' },
                { id: 'CORPORATE', label: 'Corporate' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  category === cat.id
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {showcased.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <TemplateCardVisual template={tpl} />
                  <div className="px-1">
                    <h2 className="font-bold text-base">{tpl.name}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {tpl.subtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openStudio(tpl.id)}
                  className="w-full rounded-xl bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Edit This Template Online
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 12-Feature Grid matching Image 1 */}
        <section
          id="features"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14"
        >
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-sm space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Everything Included
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                  Every detail from first invite to final toast.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openStudio()}
                className="text-sm font-semibold text-primary hover:underline cursor-pointer"
              >
                Try the live studio →
              </button>
            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {PLATFORM_FEATURES.map((feat) => (
                <div key={feat.title} className="space-y-2.5">
                  <div className="h-10 w-10 rounded-xl bg-accent text-primary inline-flex items-center justify-center">
                    <feat.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-sm">{feat.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="font-medium text-foreground">
            <span className="font-display font-bold text-base">Invitara</span> — Smart Digital Invitation &amp; Event Suite
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/templates" className="hover:text-foreground">
              Templates
            </Link>
            <Link href="/i/sanduni-ravindu-wedding?token=tok_kasun_vip" className="hover:text-foreground">
              Wedding Demo
            </Link>
            <Link href="/i/amaya-turns-five" className="hover:text-foreground">
              Birthday Demo
            </Link>
            <Link href="/i/year-end-team-meetup" className="hover:text-foreground">
              Team Pass Demo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
