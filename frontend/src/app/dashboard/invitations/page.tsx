'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CopyPlus,
  Edit3,
  PlusCircle,
  Search,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import { getInvitationTheme } from '@/lib/invitara/themes';
import type { EventStatus, InvitaraEvent } from '@/lib/invitara/types';
import { CopyButton } from '@/components/invitara/copy-button';
import { useToast } from '@/components/invitara/toast-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const STATUS_FILTERS: Array<{ value: 'ALL' | EventStatus; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'DRAFT', label: 'Drafts' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export default function InvitationsPage() {
  const { notify } = useToast();
  const [events, setEvents] = useState<InvitaraEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | EventStatus>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<InvitaraEvent | null>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  const loadEvents = useCallback(async () => {
    const list = await invitaraApi.listEvents(search, statusFilter);
    setEvents(list);
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => {
    let active = true;
    invitaraApi
      .listEvents(search, statusFilter)
      .then((list) => {
        if (!active) return;
        setEvents(list);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, statusFilter]);

  const openDeleteDialog = (event: InvitaraEvent) => {
    setDeleteTarget(event);
    deleteDialogRef.current?.showModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await invitaraApi.deleteEvent(deleteTarget.id);
    deleteDialogRef.current?.close();
    notify({
      tone: 'success',
      title: 'Invitation deleted',
      description: `"${deleteTarget.title}" has been removed.`,
    });
    setDeleteTarget(null);
    loadEvents();
  };

  const handleDuplicate = async (event: InvitaraEvent) => {
    const copy = await invitaraApi.duplicateEvent(event.id);
    if (copy) {
      notify({
        tone: 'success',
        title: 'Invitation duplicated',
        description: `Created draft "${copy.title}".`,
      });
      loadEvents();
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invitations</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, customize, publish, and share your digital event cards.
          </p>
        </div>
        <Link
          href="/dashboard/invitations/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-sm"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          New Invitation
        </Link>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <search className="relative flex-1 max-w-sm">
          <label htmlFor="invite-search" className="visually-hidden">
            Search invitations
          </label>
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="invite-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, venue, or slug..."
            className="pl-9 h-10"
          />
        </search>

        <div
          role="tablist"
          aria-label="Filter invitations by status"
          className="inline-flex rounded-xl border border-border bg-card p-1 gap-1"
        >
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(f.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-60 rounded-2xl border border-border bg-card animate-pulse"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center space-y-4">
          <Sparkles className="h-10 w-10 text-primary mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">No matching invitations</h2>
            <p className="text-sm text-muted-foreground">
              Start with an editorial template in our live invitation studio.
            </p>
          </div>
          <Link
            href="/dashboard/invitations/new"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Invitation
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => {
            const theme = getInvitationTheme(evt.themeId);
            const publicPath = `/i/${evt.slug}`;
            const shareUrl =
              typeof window !== 'undefined'
                ? `${window.location.origin}${publicPath}`
                : publicPath;

            return (
              <article
                key={evt.id}
                className="rounded-2xl border border-border bg-card shadow-xs hover:shadow-md transition-shadow flex flex-col overflow-hidden"
              >
                <div
                  className="px-5 py-4 border-b border-border"
                  style={{
                    background: theme.template.heroGrad,
                    color: theme.template.textColor,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-black/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {evt.eventType}
                    </span>
                    <span className="rounded-full bg-black/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {evt.status}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-semibold mt-2 line-clamp-1">
                    {evt.title}
                  </h2>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <p className="font-medium text-foreground">
                      {new Date(evt.startsAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                    <p className="truncate">
                      {evt.venueName || 'Venue to be announced'}
                    </p>
                    {evt.stats && (
                      <div className="flex items-center gap-3 pt-2 text-xs">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {evt.stats.confirmedHeadcount} attending
                        </span>
                        <span>{evt.stats.pending} pending</span>
                        <span>{evt.viewCount} views</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/70">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/dashboard/invitations/${evt.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 px-2.5 py-1.5 text-xs font-semibold min-h-8"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Studio
                      </Link>
                      <Link
                        href={`/dashboard/guests?eventId=${evt.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted min-h-8"
                      >
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        Guests
                      </Link>
                    </div>

                    <div className="flex items-center gap-1">
                      <CopyButton
                        value={shareUrl}
                        ariaLabel={`Copy link for ${evt.title}`}
                        variant="ghost"
                      />
                      <Link
                        href={publicPath}
                        target="_blank"
                        aria-label={`Open live page for ${evt.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(evt)}
                        aria-label={`Duplicate ${evt.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <CopyPlus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDeleteDialog(evt)}
                        aria-label={`Delete ${evt.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Native Modal Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-dialog-title"
        closedby="any"
        className="m-auto w-[min(92vw,420px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <h1 id="delete-dialog-title" className="text-lg font-bold">
          Delete this invitation?
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          This will permanently remove{' '}
          <span className="font-semibold text-foreground">
            {deleteTarget?.title}
          </span>{' '}
          and its guest RSVP list.
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            autoFocus
            onClick={() => deleteDialogRef.current?.close()}
          >
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={confirmDelete}>
            Delete Invitation
          </Button>
        </div>
      </dialog>
    </div>
  );
}
