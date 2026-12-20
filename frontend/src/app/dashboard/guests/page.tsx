'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  Download,
  MessageCircle,
  Printer,
  QrCode,
  Search,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import { demoStore } from '@/lib/invitara/demo-store';
import type {
  InvitaraEvent,
  InvitaraGuest,
  RsvpStatus,
  SalutationType,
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

function salutationText(name: string, type?: SalutationType) {
  if (type === 'COUPLE') return `${name} & Partner`;
  if (type === 'FAMILY') return `${name} & Family`;
  return name;
}

function GuestsWorkspace() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get('eventId') ?? '';
  const { notify } = useToast();

  const [events, setEvents] = useState<InvitaraEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [guests, setGuests] = useState<InvitaraGuest[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RsvpStatus | 'APPROVAL'>('ALL');
  const [functionFilter, setFunctionFilter] = useState('ALL');
  const [posterQr, setPosterQr] = useState('');

  const addDialogRef = useRef<HTMLDialogElement>(null);
  const importDialogRef = useRef<HTMLDialogElement>(null);
  const scannerDialogRef = useRef<HTMLDialogElement>(null);
  const qrSignDialogRef = useRef<HTMLDialogElement>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newSide, setNewSide] = useState("Bride's Side");
  const [newFunction, setNewFunction] = useState('Wedding');
  const [newSalutation, setNewSalutation] = useState<SalutationType>('SOLO');
  const [newPlusOnes, setNewPlusOnes] = useState('1');

  const [importText, setImportText] = useState(
    'Sofia Laurent, sofia@atelier.fr, +94771122334, VIP, COUPLE\nKai Tanaka, kai@studio.jp, +94774455667, Friends, FAMILY',
  );

  const [scanToken, setScanToken] = useState('');
  const [scanResult, setScanResult] = useState<{ ok: boolean; message: string } | null>(
    null,
  );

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

  const functionTabs = useMemo(() => {
    const set = new Set<string>(['ALL']);
    for (const g of guests) {
      if (g.functionTag) set.add(g.functionTag);
    }
    return Array.from(set);
  }, [guests]);

  const filteredGuests = useMemo(() => {
    return guests
      .filter((g) =>
        functionFilter === 'ALL' ? true : g.functionTag === functionFilter,
      )
      .filter((g) => {
        if (statusFilter === 'ALL') return true;
        if (statusFilter === 'APPROVAL') {
          return g.approvalStatus === 'PENDING_APPROVAL';
        }
        return g.rsvpStatus === statusFilter;
      })
      .filter((g) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          g.fullName.toLowerCase().includes(q) ||
          (g.email ?? '').toLowerCase().includes(q) ||
          (g.phone ?? '').toLowerCase().includes(q) ||
          (g.side ?? '').toLowerCase().includes(q)
        );
      });
  }, [guests, search, statusFilter, functionFilter]);

  const handleOpenQrSign = async () => {
    if (!activeEvent) return;
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/i/${activeEvent.slug}`
        : `https://invitara.app/i/${activeEvent.slug}`;
    const dataUrl = await QRCode.toDataURL(url, { width: 360, margin: 2 });
    setPosterQr(dataUrl);
    qrSignDialogRef.current?.showModal();
  };

  const handleSendWhatsApp = async (guest: InvitaraGuest) => {
    if (!activeEvent) return;
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    const personalUrl = `${origin}/i/${activeEvent.slug}?token=${guest.inviteToken}`;
    const dateStr = new Date(activeEvent.startsAt).toLocaleDateString(undefined, {
      dateStyle: 'medium',
    });

    const template =
      activeEvent.whatsappTemplate ||
      'Dear {salutation}, you are invited to {title} on {date}. Open your invitation here: {link}';
    const message = template
      .replaceAll('{name}', guest.fullName)
      .replaceAll('{salutation}', salutationText(guest.fullName, guest.salutationType))
      .replaceAll('{title}', activeEvent.title)
      .replaceAll('{date}', dateStr)
      .replaceAll('{link}', personalUrl);

    const digits = (guest.phone ?? '').replace(/[^0-9]/g, '');
    const waUrl = digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
    await invitaraApi.markWhatsappSent(activeEvent.id, guest.id);
    notify({
      tone: 'success',
      title: `WhatsApp link opened for ${guest.fullName}`,
    });
    loadGuests();
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !newName.trim()) return;
    try {
      await invitaraApi.createGuest(selectedEventId, {
        fullName: newName.trim(),
        email: newEmail.trim() || undefined,
        phone: newPhone.trim() || undefined,
        side: newSide.trim() || undefined,
        functionTag: newFunction.trim() || 'Main Event',
        salutationType: newSalutation,
        plusOnesAllowed: Number(newPlusOnes) || 0,
      });
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      addDialogRef.current?.close();
      notify({ tone: 'success', title: 'Guest added with personal link' });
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
        const [fullName, email, phone, groupName, salutation] = line
          .split(',')
          .map((p) => p?.trim());
        const sal: SalutationType =
          salutation === 'COUPLE' || salutation === 'FAMILY' ? salutation : 'SOLO';
        return {
          fullName: fullName || 'Guest',
          ...(email ? { email } : {}),
          ...(phone ? { phone } : {}),
          ...(groupName ? { groupName } : {}),
          salutationType: sal,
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

  const handleVerifyToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !scanToken.trim()) return;
    try {
      const res = await invitaraApi.verifyQrCheckIn(
        selectedEventId,
        scanToken.trim(),
      );
      setScanResult({
        ok: true,
        message: res.alreadyCheckedIn
          ? `${res.guest.fullName} was already checked in.`
          : `Checked in ${res.guest.fullName} (+${res.guest.plusOnesCount} guests)!`,
      });
      setScanToken('');
      loadGuests();
    } catch (err) {
      setScanResult({ ok: false, message: (err as Error).message });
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

  const attendingCount = guests.filter((g) => g.rsvpStatus === 'ATTENDING').length;
  const declinedCount = guests.filter((g) => g.rsvpStatus === 'DECLINED').length;
  const pendingCount = guests.filter((g) => g.rsvpStatus === 'PENDING').length;
  const approvalQueueCount = guests.filter(
    (g) => g.approvalStatus === 'PENDING_APPROVAL',
  ).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
            Guest List &amp; WhatsApp
          </span>
          <h1 className="text-3xl font-bold tracking-tight">
            Guests, RSVPs &amp; QR Check-In
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Personalized salutations, WhatsApp invites, approval queue &amp; printable entrance QR signs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleOpenQrSign}>
            <Printer className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Printable QR Sign
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setScanResult(null);
              scannerDialogRef.current?.showModal();
            }}
          >
            <QrCode className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Scan Pass
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => importDialogRef.current?.showModal()}
          >
            <Upload className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Import
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
            CSV
          </Button>
          <Button type="button" size="sm" onClick={() => addDialogRef.current?.showModal()}>
            <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Add Guest
          </Button>
        </div>
      </div>

      {/* Top RSVP Metrics matching Image 2 (left) */}
      <div className="grid gap-4 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-4 flex flex-col justify-center space-y-1.5">
          <Label htmlFor="guest-event-select">Active Invitation</Label>
          <select
            id="guest-event-select"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold"
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.title}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-7 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Attending
            </p>
            <p className="text-2xl font-bold font-mono mt-1">{attendingCount}</p>
            <p className="text-[11px] text-muted-foreground">
              of {guests.length} invited
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Declined
            </p>
            <p className="text-2xl font-bold font-mono mt-1">{declinedCount}</p>
            <p className="text-[11px] text-muted-foreground">responses</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Pending
            </p>
            <p className="text-2xl font-bold font-mono mt-1">{pendingCount}</p>
            <p className="text-[11px] text-muted-foreground">
              {guests.length
                ? `${Math.round(((guests.length - pendingCount) / guests.length) * 100)}% response rate`
                : '0% response rate'}
            </p>
          </div>
        </div>
      </div>

      {/* Function Tabs + Status Pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {functionTabs.map((fn) => (
            <button
              key={fn}
              type="button"
              onClick={() => setFunctionFilter(fn)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                functionFilter === fn
                  ? 'bg-card border-primary text-primary shadow-xs'
                  : 'bg-transparent border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {fn === 'ALL' ? 'All Functions' : fn}
            </button>
          ))}
        </div>

        <search className="relative flex-1 max-w-xs">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, WhatsApp, side..."
            className="pl-9 h-9"
          />
        </search>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'ALL', label: `All (${guests.length})` },
            { id: 'ATTENDING', label: `Accepted (${attendingCount})` },
            { id: 'PENDING', label: `Pending (${pendingCount})` },
            { id: 'DECLINED', label: `Declined (${declinedCount})` },
            {
              id: 'APPROVAL',
              label: `Needs Approval (${approvalQueueCount})`,
            },
          ] as const
        ).map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setStatusFilter(pill.id)}
            className={`rounded-full px-3 py-1 text-xs font-semibold border cursor-pointer ${
              statusFilter === pill.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Responsive Table */}
      <div className="responsive-table-wrap rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        <table className="responsive-table w-full text-left text-sm">
          <caption className="visually-hidden">
            Guest list, WhatsApp links, and RSVP management
          </caption>
          <thead className="border-b border-border bg-muted/50 text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Name &amp; Salutation
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Heads
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Tracking
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Send &amp; Personal Link
              </th>
              <th scope="col" className="px-4 py-3 font-semibold text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredGuests.map((guest) => {
              const personalUrl =
                activeEvent && typeof window !== 'undefined'
                  ? `${window.location.origin}/i/${activeEvent.slug}?token=${guest.inviteToken}`
                  : `/i/${activeEvent?.slug ?? ''}?token=${guest.inviteToken}`;

              return (
                <tr key={guest.id} className="hover:bg-muted/30">
                  <td data-label="Guest" className="px-4 py-3">
                    <div className="font-semibold">
                      {salutationText(guest.fullName, guest.salutationType)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {guest.phone || guest.email || 'No contact'} ·{' '}
                      {guest.side || guest.groupName || 'Guest'}
                    </div>
                  </td>
                  <td data-label="Status" className="px-4 py-3 space-y-1">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[guest.rsvpStatus]}`}
                    >
                      {guest.rsvpStatus}
                    </span>
                    {guest.approvalStatus === 'PENDING_APPROVAL' && (
                      <div className="flex items-center gap-1 pt-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await invitaraApi.updateGuest(selectedEventId, guest.id, {
                              approvalStatus: 'APPROVED',
                            });
                            loadGuests();
                          }}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                        >
                          <UserCheck className="h-3 w-3" aria-hidden="true" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await invitaraApi.updateGuest(selectedEventId, guest.id, {
                              approvalStatus: 'REJECTED',
                              rsvpStatus: 'DECLINED',
                            });
                            loadGuests();
                          }}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-600 text-white px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                        >
                          <XCircle className="h-3 w-3" aria-hidden="true" />
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                  <td data-label="Heads" className="px-4 py-3 font-mono text-xs">
                    {guest.rsvpStatus === 'ATTENDING'
                      ? `${1 + guest.plusOnesCount} / ${1 + guest.plusOnesAllowed}`
                      : `- / ${1 + guest.plusOnesAllowed}`}
                  </td>
                  <td data-label="Tracking" className="px-4 py-3 text-xs text-muted-foreground">
                    <div>
                      {guest.whatsappSentAt ? '✓ Sent' : 'Not sent'} ·{' '}
                      {guest.openedAt ? '👁 Opened' : 'Unopened'}
                    </div>
                    {guest.table?.name && (
                      <div className="text-primary font-semibold">
                        {guest.table.name}
                      </div>
                    )}
                  </td>
                  <td data-label="Invite" className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSendWhatsApp(guest)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#25D366]/15 text-[#15803d] dark:text-[#4ade80] hover:bg-[#25D366]/25 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        WhatsApp
                      </button>
                      <CopyButton
                        value={personalUrl}
                        ariaLabel={`Copy link for ${guest.fullName}`}
                        variant="ghost"
                      />
                    </div>
                  </td>
                  <td data-label="Check-In" className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="xs"
                        variant={guest.checkedInAt ? 'secondary' : 'outline'}
                        onClick={async () => {
                          await invitaraApi.toggleCheckIn(selectedEventId, guest.id);
                          loadGuests();
                        }}
                      >
                        <CheckCircle2
                          className={`mr-1 h-3.5 w-3.5 ${
                            guest.checkedInAt
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : ''
                          }`}
                          aria-hidden="true"
                        />
                        {guest.checkedInAt ? 'In' : 'Check In'}
                      </Button>
                      <button
                        type="button"
                        aria-label={`Remove ${guest.fullName}`}
                        onClick={async () => {
                          await invitaraApi.deleteGuest(selectedEventId, guest.id);
                          loadGuests();
                        }}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Guest Dialog */}
      <dialog
        ref={addDialogRef}
        aria-labelledby="add-guest-title"
        closedby="any"
        className="m-auto w-[min(92vw,480px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <h1 id="add-guest-title" className="text-lg font-bold">
          Add Guest with Personalized Salutation
        </h1>
        <form onSubmit={handleAddGuest} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ng-name">Full Name</Label>
              <Input
                id="ng-name"
                required
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Kasun Perera"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ng-sal">Invite Type</Label>
              <select
                id="ng-sal"
                value={newSalutation}
                onChange={(e) =>
                  setNewSalutation(e.target.value as SalutationType)
                }
                className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                <option value="SOLO">To You (Solo)</option>
                <option value="COUPLE">You Both (Couple)</option>
                <option value="FAMILY">Your Family</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ng-phone">WhatsApp Number</Label>
              <Input
                id="ng-phone"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+94772145531"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ng-email">Email</Label>
              <Input
                id="ng-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="guest@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ng-side">Side / Category</Label>
              <Input
                id="ng-side"
                value={newSide}
                onChange={(e) => setNewSide(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ng-fn">Function</Label>
              <Input
                id="ng-fn"
                value={newFunction}
                onChange={(e) => setNewFunction(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ng-plus">+1s Allowed</Label>
              <Input
                id="ng-plus"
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
        className="m-auto w-[min(92vw,540px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <h1 id="import-guests-title" className="text-lg font-bold">
          Import from Excel / CSV
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          One guest per line: <code>Full Name, Email, WhatsApp, Group, SOLO|COUPLE|FAMILY</code>
        </p>
        <form onSubmit={handleBulkImport} className="space-y-4 mt-4">
          <textarea
            rows={6}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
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

      {/* Printable Entrance QR Sign Dialog */}
      <dialog
        ref={qrSignDialogRef}
        aria-labelledby="qr-sign-title"
        closedby="any"
        className="m-auto w-[min(92vw,460px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl text-center"
      >
        <div className="space-y-4 border-2 border-dashed border-primary/40 rounded-2xl p-6">
          <p className="text-xs uppercase tracking-[0.25em] text-primary font-bold">
            Welcome to
          </p>
          <h1 id="qr-sign-title" className="font-display text-3xl font-bold">
            {activeEvent?.title}
          </h1>
          <p className="text-xs text-muted-foreground">
            Scan to view the schedule, find your table seat, and share photos
          </p>
          {posterQr && (
            <div className="p-3 rounded-2xl bg-white inline-block border border-slate-200 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={posterQr} alt="Event entrance QR code" width={200} height={200} />
            </div>
          )}
          <p className="text-xs font-semibold">{activeEvent?.venueName}</p>
        </div>

        <div className="flex justify-center gap-2 mt-5 no-print">
          <Button type="button" onClick={() => window.print()}>
            <Printer className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Print Entrance Sign
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => qrSignDialogRef.current?.close()}
          >
            Close
          </Button>
        </div>
      </dialog>

      {/* QR Scanner Dialog */}
      <dialog
        ref={scannerDialogRef}
        aria-labelledby="qr-verify-title"
        closedby="any"
        className="m-auto w-[min(92vw,440px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <h1 id="qr-verify-title" className="text-lg font-bold">
          Verify Guest QR Pass
        </h1>
        <form onSubmit={handleVerifyToken} className="space-y-4 mt-4">
          <Input
            required
            autoFocus
            value={scanToken}
            onChange={(e) => setScanToken(e.target.value)}
            placeholder="qr_kasun_vip_2027"
            className="font-mono"
          />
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
