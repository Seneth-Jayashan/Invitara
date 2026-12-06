'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Download,
  QrCode,
  Search,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import { demoStore } from '@/lib/invitara/demo-store';
import type {
  InvitaraEvent,
  InvitaraGuest,
  RsvpStatus,
} from '@/lib/invitara/types';
import { CopyButton } from '@/components/invitara/copy-button';
import { useToast } from '@/components/invitara/toast-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const STATUS_STYLES: Record<RsvpStatus, string> = {
  ATTENDING: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  PENDING: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  MAYBE: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  DECLINED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  WAITLISTED: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
};

function GuestsWorkspace() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get('eventId') ?? '';
  const { notify } = useToast();

  const [events, setEvents] = useState<InvitaraEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [guests, setGuests] = useState<InvitaraGuest[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RsvpStatus>('ALL');

  const addDialogRef = useRef<HTMLDialogElement>(null);
  const importDialogRef = useRef<HTMLDialogElement>(null);
  const scannerDialogRef = useRef<HTMLDialogElement>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newGroup, setNewGroup] = useState('VIP');
  const [newPlusOnes, setNewPlusOnes] = useState('1');

  const [importText, setImportText] = useState(
    'Sofia Laurent, sofia@atelier.fr, VIP\nKai Tanaka, kai@studio.jp, Speakers',
  );

  const [scanToken, setScanToken] = useState('');
  const [scanResult, setScanResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    invitaraApi.listEvents().then((list) => {
      setEvents(list);
      setSelectedEventId((curr) => curr || list[0]?.id || '');
    });
  }, []);

  const loadGuests = useCallback(async () => {
    if (!selectedEventId) return;
    const list = await invitaraApi.listGuests(selectedEventId);
    setGuests(list);
  }, [selectedEventId]);

  useEffect(() => {
    if (!selectedEventId) return;
    let active = true;
    invitaraApi.listGuests(selectedEventId).then((list) => {
      if (active) setGuests(list);
    });
    return () => {
      active = false;
    };
  }, [selectedEventId]);

  const activeEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const filteredGuests = useMemo(() => {
    return guests
      .filter((g) => (statusFilter === 'ALL' ? true : g.rsvpStatus === statusFilter))
      .filter((g) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          g.fullName.toLowerCase().includes(q) ||
          (g.email ?? '').toLowerCase().includes(q) ||
          (g.groupName ?? '').toLowerCase().includes(q)
        );
      });
  }, [guests, search, statusFilter]);

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !newName.trim()) return;
    try {
      await invitaraApi.createGuest(selectedEventId, {
        fullName: newName.trim(),
        email: newEmail.trim() || undefined,
        groupName: newGroup.trim() || 'General',
        plusOnesAllowed: Number(newPlusOnes) || 0,
      });
      setNewName('');
      setNewEmail('');
      addDialogRef.current?.close();
      notify({ tone: 'success', title: 'Guest added to list' });
      loadGuests();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Could not add guest',
        description: (err as Error).message,
      });
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId) return;
    const parsed = importText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [fullName, email, groupName] = line.split(',').map((p) => p?.trim());
        return {
          fullName: fullName || 'Guest',
          ...(email ? { email } : {}),
          ...(groupName ? { groupName } : {}),
        };
      });

    if (parsed.length === 0) return;

    const res = await invitaraApi.importGuests(selectedEventId, parsed);
    importDialogRef.current?.close();
    notify({
      tone: 'success',
      title: `Imported ${res.importedCount} guests`,
      description:
        res.skippedDuplicates > 0
          ? `${res.skippedDuplicates} duplicates skipped.`
          : undefined,
    });
    loadGuests();
  };

  const handleToggleCheckIn = async (guest: InvitaraGuest) => {
    if (!selectedEventId) return;
    await invitaraApi.toggleCheckIn(selectedEventId, guest.id);
    loadGuests();
  };

  const handleVerifyToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !scanToken.trim()) return;
    try {
      const res = await invitaraApi.verifyQrCheckIn(selectedEventId, scanToken.trim());
      setScanResult({
        ok: true,
        message: res.alreadyCheckedIn
          ? `${res.guest.fullName} was already checked in.`
          : `Checked in ${res.guest.fullName} (+${res.guest.plusOnesCount} guests)!`,
      });
      setScanToken('');
      loadGuests();
    } catch (err) {
      setScanResult({
        ok: false,
        message: (err as Error).message,
      });
    }
  };

  const handleExportCsv = () => {
    if (!selectedEventId) return;
    const csv = demoStore.exportCsv(selectedEventId);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeEvent?.slug ?? 'guests'}-list.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const attendingTotal = guests
    .filter((g) => g.rsvpStatus === 'ATTENDING')
    .reduce((sum, g) => sum + 1 + g.plusOnesCount, 0);
  const checkedInTotal = guests.filter((g) => Boolean(g.checkedInAt)).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Guests &amp; Door Check-In
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage guest lists, personal invite links, CSV imports, and QR check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setScanResult(null);
              scannerDialogRef.current?.showModal();
            }}
          >
            <QrCode className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Verify QR Pass
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => importDialogRef.current?.showModal()}
          >
            <Upload className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Bulk Import
          </Button>
          <Button type="button" variant="outline" onClick={handleExportCsv}>
            <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
          <Button type="button" onClick={() => addDialogRef.current?.showModal()}>
            <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Add Guest
          </Button>
        </div>
      </div>

      {/* Event Selector + Summary */}
      <div className="grid gap-4 lg:grid-cols-12 items-end rounded-2xl border border-border bg-card p-4 shadow-xs">
        <div className="lg:col-span-5 space-y-1.5">
          <Label htmlFor="guest-event-select">Active Event</Label>
          <select
            id="guest-event-select"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-medium"
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.title}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-7 grid grid-cols-3 gap-3 text-center sm:text-left">
          <div className="rounded-xl bg-muted/50 px-3.5 py-2.5">
            <div className="text-xs text-muted-foreground">Invited</div>
            <div className="text-xl font-bold font-mono">{guests.length}</div>
          </div>
          <div className="rounded-xl bg-emerald-500/10 px-3.5 py-2.5">
            <div className="text-xs text-emerald-700 dark:text-emerald-300">
              Confirmed Headcount
            </div>
            <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-300">
              {attendingTotal}
            </div>
          </div>
          <div className="rounded-xl bg-blue-500/10 px-3.5 py-2.5">
            <div className="text-xs text-blue-700 dark:text-blue-300">
              Checked In
            </div>
            <div className="text-xl font-bold font-mono text-blue-700 dark:text-blue-300">
              {checkedInTotal}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <search className="relative flex-1 max-w-sm">
          <label htmlFor="guest-search" className="visually-hidden">
            Search guests
          </label>
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="guest-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, email, or group..."
            className="pl-9 h-10"
          />
        </search>

        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'ATTENDING', 'PENDING', 'MAYBE', 'WAITLISTED', 'DECLINED'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {st}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="responsive-table-wrap rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        <table className="responsive-table w-full text-left text-sm">
          <caption className="visually-hidden">
            Guest list and RSVP check-in status
          </caption>
          <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Guest
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Group
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                RSVP
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Dietary / Notes
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Personal Invite
              </th>
              <th scope="col" className="px-4 py-3 font-semibold text-right">
                Door Check-In
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredGuests.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  No guests match your current filters.
                </td>
              </tr>
            ) : (
              filteredGuests.map((guest) => {
                const personalUrl =
                  activeEvent && typeof window !== 'undefined'
                    ? `${window.location.origin}/i/${activeEvent.slug}?token=${guest.inviteToken}`
                    : `/i/${activeEvent?.slug ?? ''}?token=${guest.inviteToken}`;

                return (
                  <tr key={guest.id} className="hover:bg-muted/30 transition-colors">
                    <td data-label="Guest" className="px-4 py-3">
                      <div className="font-semibold">{guest.fullName}</div>
                      {guest.email && (
                        <div className="text-xs text-muted-foreground">
                          {guest.email}
                        </div>
                      )}
                    </td>
                    <td data-label="Group" className="px-4 py-3 text-xs font-medium">
                      {guest.groupName || 'General'}
                    </td>
                    <td data-label="RSVP" className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[guest.rsvpStatus]}`}
                      >
                        {guest.rsvpStatus}
                        {guest.rsvpStatus === 'ATTENDING' && guest.plusOnesCount > 0
                          ? ` (+${guest.plusOnesCount})`
                          : ''}
                      </span>
                    </td>
                    <td data-label="Notes" className="px-4 py-3 text-xs text-muted-foreground">
                      {guest.dietaryNotes || '—'}
                    </td>
                    <td data-label="Invite Link" className="px-4 py-3">
                      <CopyButton
                        value={personalUrl}
                        label="VIP Link"
                        ariaLabel={`Copy VIP link for ${guest.fullName}`}
                      />
                    </td>
                    <td data-label="Check-In" className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="xs"
                          variant={guest.checkedInAt ? 'secondary' : 'outline'}
                          onClick={() => handleToggleCheckIn(guest)}
                        >
                          <CheckCircle2
                            className={`mr-1 h-3.5 w-3.5 ${
                              guest.checkedInAt
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : ''
                            }`}
                            aria-hidden="true"
                          />
                          {guest.checkedInAt ? 'Checked In' : 'Check In'}
                        </Button>
                        <button
                          type="button"
                          aria-label={`Remove ${guest.fullName}`}
                          onClick={async () => {
                            if (!selectedEventId) return;
                            await invitaraApi.deleteGuest(selectedEventId, guest.id);
                            loadGuests();
                          }}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add Guest Dialog */}
      <dialog
        ref={addDialogRef}
        aria-labelledby="add-guest-title"
        closedby="any"
        className="m-auto w-[min(92vw,440px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <h1 id="add-guest-title" className="text-lg font-bold">
          Add Guest
        </h1>
        <form onSubmit={handleAddGuest} className="space-y-4 mt-4">
          <div className="space-y-1.5">
            <Label htmlFor="new-guest-name">Full Name</Label>
            <Input
              id="new-guest-name"
              required
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Elena Rostova"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-guest-email">Email (optional)</Label>
            <Input
              id="new-guest-email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="elena@example.com"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="new-guest-group">Group / Table</Label>
              <Input
                id="new-guest-group"
                value={newGroup}
                onChange={(e) => setNewGroup(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-guest-plus">Plus-Ones Allowed</Label>
              <Input
                id="new-guest-plus"
                type="number"
                min={0}
                max={10}
                value={newPlusOnes}
                onChange={(e) => setNewPlusOnes(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => addDialogRef.current?.close()}
            >
              Cancel
            </Button>
            <Button type="submit">Add Guest</Button>
          </div>
        </form>
      </dialog>

      {/* Bulk Import Dialog */}
      <dialog
        ref={importDialogRef}
        aria-labelledby="import-guests-title"
        closedby="any"
        className="m-auto w-[min(92vw,520px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <h1 id="import-guests-title" className="text-lg font-bold">
          Bulk Import Guests
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Paste one guest per line: <code>Full Name, Email, Group</code>
        </p>
        <form onSubmit={handleBulkImport} className="space-y-4 mt-4">
          <textarea
            rows={6}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            aria-label="CSV guest rows"
            className="w-full rounded-xl border border-input bg-background p-3 font-mono text-xs"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => importDialogRef.current?.close()}
            >
              Cancel
            </Button>
            <Button type="submit">Import Guests</Button>
          </div>
        </form>
      </dialog>

      {/* QR Pass Verifier Dialog */}
      <dialog
        ref={scannerDialogRef}
        aria-labelledby="qr-verify-title"
        closedby="any"
        className="m-auto w-[min(92vw,440px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <h1 id="qr-verify-title" className="text-lg font-bold">
          Verify Guest QR Pass
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Paste or scan a guest&apos;s QR pass token to check them in instantly.
        </p>
        <form onSubmit={handleVerifyToken} className="space-y-4 mt-4">
          <div className="space-y-1.5">
            <Label htmlFor="qr-token-input">Pass Token</Label>
            <Input
              id="qr-token-input"
              required
              autoFocus
              value={scanToken}
              onChange={(e) => setScanToken(e.target.value)}
              placeholder="qr_elena_vip_2027"
              className="font-mono"
            />
          </div>
          {scanResult && (
            <div
              role="status"
              className={`rounded-xl p-3 text-sm border ${
                scanResult.ok
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                  : 'bg-destructive/10 border-destructive/25 text-destructive'
              }`}
            >
              {scanResult.message}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => scannerDialogRef.current?.close()}
            >
              Close
            </Button>
            <Button type="submit">Verify &amp; Check In</Button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

export default function GuestsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto py-12 text-sm text-muted-foreground">
          Loading guest directory...
        </div>
      }
    >
      <GuestsWorkspace />
    </Suspense>
  );
}
