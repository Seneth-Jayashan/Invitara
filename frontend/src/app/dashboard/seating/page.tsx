'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Armchair,
  CheckCircle2,
  Circle,
  Plus,
  Printer,
  RectangleHorizontal,
  Sparkles,
  Square,
  Trash2,
  Users,
} from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import type {
  InvitaraEvent,
  InvitaraGuest,
  SeatingTable,
} from '@/lib/invitara/types';
import { useToast } from '@/components/invitara/toast-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export default function SeatingPage() {
  const { notify } = useToast();
  const [events, setEvents] = useState<InvitaraEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [tables, setTables] = useState<SeatingTable[]>([]);
  const [guests, setGuests] = useState<InvitaraGuest[]>([]);
  const [seatingPublished, setSeatingPublished] = useState(false);

  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [assignGuestId, setAssignGuestId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{
    tableId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const addTableDialogRef = useRef<HTMLDialogElement>(null);
  const printCardsDialogRef = useRef<HTMLDialogElement>(null);

  const [newTableName, setNewTableName] = useState('Table 6');
  const [newTableShape, setNewTableShape] = useState<
    'ROUND' | 'SQUARE' | 'LONG' | 'HEAD'
  >('ROUND');
  const [newTableCap, setNewTableCap] = useState('8');

  useEffect(() => {
    invitaraApi.listEvents().then((list) => {
      setEvents(list);
      if (list[0]?.id) setSelectedEventId(list[0].id);
    });
  }, []);

  const refreshFloorplan = useCallback(async () => {
    if (!selectedEventId) return;
    const data = await invitaraApi.getFloorplan(selectedEventId);
    setTables(data.tables);
    setGuests(data.guests);
    setSeatingPublished(data.seatingPublished);
    setSelectedTableId((curr) => curr ?? data.tables[0]?.id ?? null);
  }, [selectedEventId]);

  useEffect(() => {
    if (!selectedEventId) return;
    let active = true;
    invitaraApi.getFloorplan(selectedEventId).then((data) => {
      if (!active) return;
      setTables(data.tables);
      setGuests(data.guests);
      setSeatingPublished(data.seatingPublished);
      setSelectedTableId(data.tables[0]?.id ?? null);
    });
    return () => {
      active = false;
    };
  }, [selectedEventId]);

  const seatedGuests = useMemo(
    () => guests.filter((g) => Boolean(g.tableId)),
    [guests],
  );
  const unseatedGuests = useMemo(
    () =>
      guests.filter(
        (g) => !g.tableId && g.rsvpStatus !== 'DECLINED',
      ),
    [guests],
  );
  const totalSeats = tables.reduce((s, t) => s + t.capacity, 0);
  const seatedHeads = seatedGuests.reduce(
    (s, g) => s + 1 + (g.plusOnesCount ?? 0),
    0,
  );
  const totalHeads = guests
    .filter((g) => g.rsvpStatus !== 'DECLINED')
    .reduce((s, g) => s + 1 + (g.plusOnesCount ?? 0), 0);

  const selectedTable =
    tables.find((t) => t.id === selectedTableId) ?? tables[0] ?? null;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(
      10,
      Math.min(
        rect.width - 130,
        Math.round((e.clientX - rect.left - dragging.offsetX) / 10) * 10,
      ),
    );
    const y = Math.max(
      10,
      Math.min(
        rect.height - 130,
        Math.round((e.clientY - rect.top - dragging.offsetY) / 10) * 10,
      ),
    );
    setTables((prev) =>
      prev.map((t) =>
        t.id === dragging.tableId ? { ...t, posX: x, posY: y } : t,
      ),
    );
  };

  const handlePointerUp = async () => {
    if (!dragging || !selectedEventId) return;
    const moved = tables.find((t) => t.id === dragging.tableId);
    setDragging(null);
    if (moved) {
      await invitaraApi.updateTable(selectedEventId, moved.id, {
        posX: moved.posX,
        posY: moved.posY,
      });
    }
  };

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !newTableName.trim()) return;
    const created = await invitaraApi.createTable(selectedEventId, {
      name: newTableName.trim(),
      shape: newTableShape,
      capacity: Number(newTableCap) || 8,
      posX: 160 + (tables.length % 3) * 140,
      posY: 120 + Math.floor(tables.length / 3) * 120,
    });
    addTableDialogRef.current?.close();
    setNewTableName(`Table ${tables.length + 2}`);
    setSelectedTableId(created.id);
    notify({ tone: 'success', title: `Added ${created.name}` });
    refreshFloorplan();
  };

  const handleAutoSeat = async () => {
    if (!selectedEventId) return;
    const res = await invitaraApi.autoSeatGuests(selectedEventId);
    notify({
      tone: 'success',
      title: `Auto-seated ${res.seatedCount} guests`,
    });
    refreshFloorplan();
  };

  const handleTogglePublish = async () => {
    if (!selectedEventId) return;
    const next = !seatingPublished;
    await invitaraApi.updateEvent(selectedEventId, { seatingPublished: next });
    setSeatingPublished(next);
    notify({
      tone: 'success',
      title: next
        ? 'Seating plan published to live invitation!'
        : 'Seating plan set to draft',
    });
  };

  const handleSeatClick = async (table: SeatingTable, seatNum: number) => {
    if (!selectedEventId) return;
    const occupant = guests.find(
      (g) => g.tableId === table.id && g.seatNumber === seatNum,
    );

    if (assignGuestId) {
      await invitaraApi.assignSeat(
        selectedEventId,
        assignGuestId,
        table.id,
        seatNum,
      );
      setAssignGuestId(null);
      refreshFloorplan();
      return;
    }

    if (occupant) {
      await invitaraApi.assignSeat(selectedEventId, occupant.id, null, null);
      notify({
        tone: 'info',
        title: `Unseated ${occupant.fullName}`,
      });
      refreshFloorplan();
    }
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Header matching Image 2 (center) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
            Guest Management
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Table arrangement
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {tables.length} tables · {seatedHeads}/{totalHeads} heads seated ·{' '}
            {totalSeats} seats total
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select event for seating plan"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="h-9 rounded-xl border border-input bg-card px-3 text-xs font-semibold"
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.title}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant={seatingPublished ? 'secondary' : 'outline'}
            size="sm"
            onClick={handleTogglePublish}
          >
            <CheckCircle2
              className={`mr-1.5 h-4 w-4 ${
                seatingPublished ? 'text-primary' : ''
              }`}
              aria-hidden="true"
            />
            {seatingPublished ? 'Published to Invite' : 'Publish Seating'}
          </Button>

          <Button type="button" variant="outline" size="sm" onClick={handleAutoSeat}>
            <Sparkles className="mr-1.5 h-4 w-4 text-primary" aria-hidden="true" />
            Auto-Seat
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => printCardsDialogRef.current?.showModal()}
          >
            <Printer className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Print Chart &amp; Name Cards
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => addTableDialogRef.current?.showModal()}
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Add Table
          </Button>
        </div>
      </div>

      {/* Main Split Floorplan + Guest Sidebar */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Unseated Guests Panel */}
        <aside className="lg:col-span-3 rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Users className="h-4 w-4 text-primary" aria-hidden="true" />
              Unseated Guests
            </div>
            <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs font-bold">
              {unseatedGuests.length}
            </span>
          </div>

          <p className="text-[11px] text-muted-foreground">
            Click a guest below, then click any open seat on a table to assign them.
          </p>

          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
            {unseatedGuests.length === 0 ? (
              <p className="text-xs text-muted-foreground py-6 text-center">
                All active guests are seated!
              </p>
            ) : (
              unseatedGuests.map((g) => {
                const active = assignGuestId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      setAssignGuestId(active ? null : g.id)
                    }
                    className={`w-full text-left rounded-xl border px-3 py-2 text-xs transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      active
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                        : 'border-border bg-background hover:bg-muted'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{g.fullName}</p>
                      <p
                        className={`text-[10px] truncate ${
                          active ? 'opacity-90' : 'text-muted-foreground'
                        }`}
                      >
                        {g.side || g.groupName || 'Guest'} ·{' '}
                        {1 + (g.plusOnesCount ?? 0)} head(s)
                      </p>
                    </div>
                    <span className="font-mono text-[10px] font-bold shrink-0">
                      {initialsOf(g.fullName)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Center Interactive Blueprint Canvas */}
        <section className="lg:col-span-9 space-y-3">
          {/* Quick Shape Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Armchair className="h-4 w-4 text-primary" aria-hidden="true" />
              Drag any table to arrange your room · Click a seat chip to assign or clear
            </div>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { shape: 'ROUND' as const, icon: Circle, label: 'Round' },
                  { shape: 'SQUARE' as const, icon: Square, label: 'Square' },
                  {
                    shape: 'LONG' as const,
                    icon: RectangleHorizontal,
                    label: 'Long',
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.shape}
                  type="button"
                  onClick={() => {
                    setNewTableShape(item.shape);
                    addTableDialogRef.current?.showModal();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted cursor-pointer"
                >
                  <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Canvas */}
          <div
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative h-[580px] w-full rounded-2xl border border-border bg-card shadow-inner overflow-hidden select-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(180,150,160,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(180,150,160,0.12) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          >
            {tables.map((table) => {
              const isSelected = selectedTable?.id === table.id;
              const isWide = table.shape === 'HEAD' || table.shape === 'LONG';
              const boxW = isWide ? 184 : 136;
              const boxH = isWide ? 92 : 136;
              const seatCount = table.capacity;

              return (
                <div
                  key={table.id}
                  onPointerDown={(e) => {
                    const rect = (
                      e.currentTarget as HTMLDivElement
                    ).getBoundingClientRect();
                    setSelectedTableId(table.id);
                    setDragging({
                      tableId: table.id,
                      offsetX: e.clientX - rect.left,
                      offsetY: e.clientY - rect.top,
                    });
                  }}
                  style={{
                    left: `${table.posX}px`,
                    top: `${table.posY}px`,
                    width: `${boxW}px`,
                    height: `${boxH}px`,
                  }}
                  className={`absolute flex flex-col items-center justify-center border-2 transition-shadow cursor-grab active:cursor-grabbing p-2 ${
                    table.shape === 'ROUND' ? 'rounded-full' : 'rounded-2xl'
                  } ${
                    isSelected
                      ? 'border-primary bg-card shadow-lg ring-4 ring-primary/15'
                      : 'border-border bg-card/95 shadow-sm'
                  }`}
                >
                  <div className="text-center pointer-events-none">
                    <p className="text-xs font-bold leading-tight">{table.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {
                        guests.filter((g) => g.tableId === table.id).length
                      }
                      /{seatCount} seated
                    </p>
                  </div>

                  {/* Seat Chips around perimeter */}
                  {Array.from({ length: seatCount }, (_, idx) => {
                    const seatNum = idx + 1;
                    const angle = (idx / seatCount) * Math.PI * 2 - Math.PI / 2;
                    const rx = boxW / 2 + 12;
                    const ry = boxH / 2 + 12;
                    const sx = boxW / 2 + Math.cos(angle) * rx - 12;
                    const sy = boxH / 2 + Math.sin(angle) * ry - 12;

                    const occupant = guests.find(
                      (g) => g.tableId === table.id && g.seatNumber === seatNum,
                    );

                    return (
                      <button
                        key={seatNum}
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => handleSeatClick(table, seatNum)}
                        title={
                          occupant
                            ? `${occupant.fullName} (click to unseat)`
                            : `Seat ${seatNum}`
                        }
                        style={{ left: `${sx}px`, top: `${sy}px` }}
                        className={`absolute h-6 w-6 rounded-full text-[9px] font-bold flex items-center justify-center border shadow-xs transition-transform hover:scale-110 cursor-pointer ${
                          occupant
                            ? 'bg-primary text-primary-foreground border-primary'
                            : assignGuestId
                              ? 'bg-accent text-primary border-primary animate-pulse'
                              : 'bg-background text-muted-foreground border-border'
                        }`}
                      >
                        {occupant ? initialsOf(occupant.fullName) : seatNum}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {selectedTable && (
            <div className="rounded-2xl border border-border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">{selectedTable.name}</p>
                <p className="text-xs text-muted-foreground">
                  Shape: {selectedTable.shape} · Capacity: {selectedTable.capacity}{' '}
                  seats
                </p>
              </div>
              <Button
                type="button"
                variant="destructive"
                size="xs"
                onClick={async () => {
                  if (!selectedEventId) return;
                  await invitaraApi.deleteTable(selectedEventId, selectedTable.id);
                  setSelectedTableId(null);
                  refreshFloorplan();
                }}
              >
                <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Remove Table
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* Add Table Dialog */}
      <dialog
        ref={addTableDialogRef}
        aria-labelledby="add-table-title"
        closedby="any"
        className="m-auto w-[min(92vw,420px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <h1 id="add-table-title" className="text-lg font-bold">
          Add Table to Floorplan
        </h1>
        <form onSubmit={handleAddTable} className="space-y-4 mt-4">
          <div className="space-y-1.5">
            <Label htmlFor="tbl-name">Table Name</Label>
            <Input
              id="tbl-name"
              required
              autoFocus
              value={newTableName}
              onChange={(e) => setNewTableName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="tbl-shape">Shape</Label>
              <select
                id="tbl-shape"
                value={newTableShape}
                onChange={(e) =>
                  setNewTableShape(
                    e.target.value as 'ROUND' | 'SQUARE' | 'LONG' | 'HEAD',
                  )
                }
                className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                <option value="ROUND">Round Table</option>
                <option value="SQUARE">Square Table</option>
                <option value="LONG">Long Banquet</option>
                <option value="HEAD">Head Table</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tbl-cap">Seats</Label>
              <Input
                id="tbl-cap"
                type="number"
                min={2}
                max={24}
                value={newTableCap}
                onChange={(e) => setNewTableCap(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => addTableDialogRef.current?.close()}
            >
              Cancel
            </Button>
            <Button type="submit">Add Table</Button>
          </div>
        </form>
      </dialog>

      {/* Printable Seating Chart & Foldable Name Cards Dialog */}
      <dialog
        ref={printCardsDialogRef}
        aria-labelledby="print-seating-title"
        closedby="any"
        className="m-auto w-[min(94vw,760px)] rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border pb-3 no-print">
          <h1 id="print-seating-title" className="text-lg font-bold">
            Printable Seating Chart &amp; Foldable Place Cards
          </h1>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={() => window.print()}>
              <Printer className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Print / Save PDF
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => printCardsDialogRef.current?.close()}
            >
              Close
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="grid gap-3 sm:grid-cols-2">
            {tables.map((t) => {
              const members = guests.filter((g) => g.tableId === t.id);
              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-border p-3.5 space-y-1.5"
                >
                  <p className="font-bold text-sm">{t.name}</p>
                  {members.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No guests assigned</p>
                  ) : (
                    <ul className="text-xs space-y-0.5">
                      {members.map((m) => (
                        <li key={m.id}>
                          Seat {m.seatNumber ?? '-'}: {m.fullName}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          <div>
            <h2 className="text-sm font-bold mb-2">Foldable Name Cards</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {seatedGuests.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl border border-dashed border-border p-4 text-center space-y-1"
                >
                  <p className="text-[10px] uppercase tracking-widest text-primary font-semibold">
                    {tables.find((t) => t.id === g.tableId)?.name ?? 'Reserved'}
                  </p>
                  <p className="font-display text-lg font-bold">{g.fullName}</p>
                  {g.seatNumber && (
                    <p className="text-[11px] text-muted-foreground">
                      Seat #{g.seatNumber}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}

