'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CalendarCheck2,
  Lock,
  Palette,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { InvitationCardPreview } from '@/components/invitara/invitation-card-preview';

const SHOWCASE_PRESETS = [
  {
    id: 'wedding',
    label: 'Autumn Wedding',
    slug: 'aria-liam-wedding',
    data: {
      title: 'Aria & Liam',
      subtitle: 'An evening of candlelight, botanicals & strings',
      hostNames: 'Aria Montgomery & Liam Vance',
      eventType: 'WEDDING',
      startsAt: '2027-05-22T16:30:00.000Z',
      timezone: 'America/New_York',
      venueName: 'The Conservatory Glasshouse',
      venueAddress: '480 Botanical Parkway, Brooklyn, NY',
      themeId: 'champagne-editorial',
      dressCode: 'Black Tie Optional — Earth & Champagne Tones',
      designConfig: {
        envelopeReveal: false,
        fontStyle: 'editorial' as const,
        showCountdown: true,
      },
    },
  },
  {
    id: 'gala',
    label: 'Patron Gala',
    slug: 'lumiere-gala-2026',
    data: {
      title: 'Lumiere Patron Gala',
      subtitle: 'Annual Contemporary Art & Design Benefit',
      hostNames: 'Lumiere Foundation',
      eventType: 'GALA',
      startsAt: '2027-06-18T19:00:00.000Z',
      timezone: 'America/Los_Angeles',
      venueName: 'Obsidian Pavilion & Sculpture Court',
      venueAddress: '920 Museum Row, Los Angeles, CA',
      themeId: 'midnight-noir',
      dressCode: 'Black Tie — Monochrome & Gold Accents',
      designConfig: {
        envelopeReveal: false,
        fontStyle: 'editorial' as const,
        showCountdown: true,
      },
    },
  },
  {
    id: 'summit',
    label: 'Executive Summit',
    slug: 'nexus-summit-2026',
    data: {
      title: 'Nexus Product & AI Summit',
      subtitle: 'Builders, Design Leaders & Systems Architects',
      hostNames: 'Nexus Labs',
      eventType: 'CONFERENCE',
      startsAt: '2027-07-09T09:00:00.000Z',
      timezone: 'Europe/London',
      venueName: 'The Barbican Conservatory Hall',
      venueAddress: 'Silk Street, London EC2Y 8DS',
      themeId: 'cobalt-executive',
      dressCode: 'Smart Casual / Studio Attire',
      designConfig: {
        envelopeReveal: false,
        fontStyle: 'modern' as const,
        showCountdown: true,
      },
    },
  },
];

const FEATURES = [
  {
    icon: Palette,
    title: 'Live Invitation Studio',
    description:
      'Split-screen studio with curated luxury themes, editorial serif or modern sans pairings, envelope reveals, timelines, and instant device previews.',
  },
  {
    icon: QrCode,
    title: 'Signed QR Entry Passes',
    description:
      'Every confirmed guest receives an HMAC-signed digital pass with instant camera or token check-in at your venue door.',
  },
  {
    icon: CalendarCheck2,
    title: 'Smart Capacity & Waitlist',
    description:
      'Enforce headcount limits with automatic waitlisting, plus-one allowances, dietary notes, and one-click RFC 5545 calendar downloads.',
  },
  {
    icon: Users,
    title: 'Guest CRM & CSV Pipelines',
    description:
      'Import hundreds of guests in seconds, segment VIPs and tables, generate personal invite tokens, and export formula-safe CSV reports.',
  },
  {
    icon: Lock,
    title: 'PIN Protection & Privacy',
    description:
      'Gate private celebrations with scrypt-hashed access PINs, keeping venue addresses and meeting links concealed until unlocked.',
  },
  {
    icon: ShieldCheck,
    title: 'Enterprise-Grade Security',
    description:
      'Supabase JWT verification, rate-limited public RSVP endpoints, honeypot bot defense, strict URL sanitization, and security headers.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [activeId, setActiveId] = useState('wedding');
  const activePreset =
    SHOWCASE_PRESETS.find((p) => p.id === activeId) ?? SHOWCASE_PRESETS[0];

  const handleLaunchDemo = () => {
    document.cookie = 'invitara_demo=1; path=/; max-age=86400; SameSite=Lax';
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-xl bg-primary text-primary-foreground inline-flex items-center justify-center font-display text-lg font-bold shadow-sm">
              I
            </span>
            <span className="text-lg font-bold tracking-tight">Invitara</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              Platform
            </a>
            <a href="#showcase" className="hover:text-foreground transition-colors">
              Live Showcase
            </a>
            <Link href="/i/lumiere-gala-2026" className="hover:text-foreground transition-colors">
              Demo Invite
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              Sign in
            </Link>
            <button
              type="button"
              onClick={handleLaunchDemo}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-sm transition-colors cursor-pointer"
            >
              Open Studio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,oklch(0.55_0.18_262/0.12),transparent_65%)]"
          />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-primary shadow-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Create. Invite. Celebrate.
              </div>

              <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.06]">
                Digital invitations crafted like bespoke stationery, powered by real-time intelligence.
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
                Design unforgettable wedding, gala, and executive summit invitations in minutes. Track live RSVPs, enforce capacity waitlists, issue signed QR entry passes, and check guests in smoothly at the door.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleLaunchDemo}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-md transition-all cursor-pointer"
                >
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  Launch Interactive Studio
                </button>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-semibold hover:bg-muted transition-colors"
                >
                  Create Free Account
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/70 max-w-lg">
                <div>
                  <div className="text-xl font-bold font-mono">6</div>
                  <div className="text-xs text-muted-foreground">Editorial Themes</div>
                </div>
                <div>
                  <div className="text-xl font-bold font-mono">QR</div>
                  <div className="text-xs text-muted-foreground">Signed Door Passes</div>
                </div>
                <div>
                  <div className="text-xl font-bold font-mono">&lt;1s</div>
                  <div className="text-xs text-muted-foreground">Live RSVP &amp; Sync</div>
                </div>
              </div>
            </div>

            {/* Interactive Hero Card Preview */}
            <div id="showcase" className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-border bg-card p-1 gap-1" role="tablist" aria-label="Invitation showcase themes">
                  {SHOWCASE_PRESETS.map((preset) => {
                    const selected = preset.id === activeId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveId(preset.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          selected
                            ? 'bg-primary text-primary-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <Link
                  href={`/i/${activePreset.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Open full live invite
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <InvitationCardPreview
                data={activePreset.data}
                compact
                onRsvpClick={() => router.push(`/i/${activePreset.slug}`)}
              />
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Built for hosts, planners, and enterprise venues.
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg">
              Every detail from design composition to door check-in is engineered for speed, accessibility, and cryptographic security.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-xs hover:shadow-md transition-shadow space-y-3"
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary inline-flex items-center justify-center">
                  <feature.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <span className="font-display font-bold text-base">Invitara</span>
            <span>— Smart Digital Invitation &amp; Event Platform</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/i/aria-liam-wedding" className="hover:text-foreground">
              Wedding Demo
            </Link>
            <Link href="/i/lumiere-gala-2026" className="hover:text-foreground">
              Gala Demo
            </Link>
            <Link href="/i/nexus-summit-2026" className="hover:text-foreground">
              Summit Demo
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
