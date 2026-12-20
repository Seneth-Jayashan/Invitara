'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Edit3, Music, Sparkles, Users } from 'lucide-react';
import { setDemoCookie } from '@/lib/invitara/api';
import {
  INVITATION_TEMPLATES,
  type TemplateCategory,
} from '@/lib/invitara/templates';
import { TemplateCardVisual } from '@/components/invitara/template-card-visual';

const CATEGORIES: Array<{ id: TemplateCategory; label: string }> = [
  { id: 'ALL', label: `All designs (${INVITATION_TEMPLATES.length})` },
  {
    id: 'WEDDING',
    label: `Wedding (${INVITATION_TEMPLATES.filter((t) => t.category === 'WEDDING').length})`,
  },
  {
    id: 'BIRTHDAY',
    label: `Birthday (${INVITATION_TEMPLATES.filter((t) => t.category === 'BIRTHDAY').length})`,
  },
  {
    id: 'PARTIES',
    label: `Parties (${INVITATION_TEMPLATES.filter((t) => t.category === 'PARTIES').length})`,
  },
  {
    id: 'CORPORATE',
    label: `Corporate (${INVITATION_TEMPLATES.filter((t) => t.category === 'CORPORATE').length})`,
  },
];

export default function TemplatesGalleryPage() {
  const router = useRouter();
  const [category, setCategory] = useState<TemplateCategory>('ALL');

  const visible = INVITATION_TEMPLATES.filter((t) =>
    category === 'ALL' ? true : t.category === category,
  );

  const handleUseTemplate = (templateId: string) => {
    setDemoCookie(true);
    router.push(`/dashboard/invitations/new?template=${templateId}`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-xl bg-primary text-primary-foreground inline-flex items-center justify-center font-display text-lg font-bold">
              I
            </span>
            <span className="text-lg font-bold tracking-tight">Invitara</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              onClick={() => setDemoCookie(true)}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Open Studio
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Every design includes Music · Online Editor · Guest Names · QR Pass
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">
            Templates for Every Celebration
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Pick a luxury wedding envelope, interactive birthday card, holiday snow globe, or corporate pass and customize every word online.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Feature Bar */}
        <div className="rounded-2xl border border-border bg-card/80 px-5 py-3 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Music className="h-4 w-4 text-primary" aria-hidden="true" />
            Background Music Library
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Edit3 className="h-4 w-4 text-primary" aria-hidden="true" />
            Edit Anytime After Sending
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4 text-primary" aria-hidden="true" />
            Personalized Guest Salutations
          </span>
        </div>

        {/* Template Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((tpl) => (
            <article
              key={tpl.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <TemplateCardVisual template={tpl} />
                <div className="px-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-bold text-base">{tpl.name}</h2>
                    <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-semibold text-accent-foreground">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{tpl.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleUseTemplate(tpl.id)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                Customize Online
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

