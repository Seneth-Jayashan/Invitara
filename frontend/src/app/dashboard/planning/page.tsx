'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  Download,
  Image as ImageIcon,
  Plus,
  ShieldCheck,
  Store,
  Trash2,
  Users,
  Wallet,
  Wine,
} from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import type {
  BudgetItem,
  CoPlanner,
  GuestPhoto,
  InvitaraEvent,
  PlanningTask,
  VendorItem,
} from '@/lib/invitara/types';
import { useToast } from '@/components/invitara/toast-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type PlanTab = 'checklist' | 'budget' | 'vendors' | 'liquor' | 'coplanners' | 'gallery';

export default function PlanningToolsPage() {
  const { notify } = useToast();
  const [events, setEvents] = useState<InvitaraEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [tab, setTab] = useState<PlanTab>('checklist');

  const [tasks, setTasks] = useState<PlanningTask[]>([]);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [coPlanners, setCoPlanners] = useState<CoPlanner[]>([]);
  const [guestPhotos, setGuestPhotos] = useState<GuestPhoto[]>([]);

  // Form inputs
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState('');

  const [budgetTitle, setBudgetTitle] = useState('');
  const [budgetEst, setBudgetEst] = useState('');
  const [budgetAct, setBudgetAct] = useState('');
  const [budgetDep, setBudgetDep] = useState('');

  const [vendorName, setVendorName] = useState('');
  const [vendorCat, setVendorCat] = useState('Photography');
  const [vendorPhone, setVendorPhone] = useState('');

  const [cpName, setCpName] = useState('');
  const [cpEmail, setCpEmail] = useState('');
  const [cpRole, setCpRole] = useState('Family Co-Planner');

  const [liquorGuests, setLiquorGuests] = useState(120);
  const [drinkerPct, setDrinkerPct] = useState(70);
  const [hoursCount, setHoursCount] = useState(5);

  useEffect(() => {
    invitaraApi.listEvents().then((list) => {
      setEvents(list);
      if (list[0]?.id) {
        setSelectedEventId(list[0].id);
        const confirmed = list[0].stats?.confirmedHeadcount || 120;
        setLiquorGuests(confirmed);
      }
    });
  }, []);

  const reloadBundle = useCallback(async () => {
    if (!selectedEventId) return;
    const bundle = await invitaraApi.getPlanningBundle(selectedEventId);
    setTasks(bundle.tasks);
    setBudgetItems(bundle.budgetItems);
    setVendors(bundle.vendors);
    setCoPlanners(bundle.coPlanners);
    setGuestPhotos(bundle.guestPhotos);
  }, [selectedEventId]);

  useEffect(() => {
    if (!selectedEventId) return;
    let active = true;
    invitaraApi.getPlanningBundle(selectedEventId).then((bundle) => {
      if (!active) return;
      setTasks(bundle.tasks);
      setBudgetItems(bundle.budgetItems);
      setVendors(bundle.vendors);
      setCoPlanners(bundle.coPlanners);
      setGuestPhotos(bundle.guestPhotos);
    });
    return () => {
      active = false;
    };
  }, [selectedEventId]);

  const totalEst = budgetItems.reduce((s, b) => s + b.estimatedAmount, 0);
  const totalAct = budgetItems.reduce((s, b) => s + b.actualAmount, 0);
  const totalDep = budgetItems.reduce((s, b) => s + b.depositPaid, 0);

  // Liquor estimator logic
  const drinkingGuests = Math.round((liquorGuests * drinkerPct) / 100);
  const totalDrinks = drinkingGuests * Math.max(1, hoursCount);
  const spiritsBottles = Math.ceil((totalDrinks * 0.4) / 16);
  const wineBottles = Math.ceil((totalDrinks * 0.3) / 5);
  const beerCases = Math.ceil((totalDrinks * 0.3) / 24);
  const champagneBottles = Math.ceil(liquorGuests / 6);
  const softDrinkLitres = Math.ceil(liquorGuests * 0.75);

  const exportBudgetCsv = () => {
    const rows = [
      ['Item', 'Category', 'Estimated', 'Actual', 'Deposit Paid'].join(','),
      ...budgetItems.map((b) =>
        [
          `"${b.title.replace(/"/g, '""')}"`,
          `"${b.category}"`,
          b.estimatedAmount,
          b.actualAmount,
          b.depositPaid,
        ].join(','),
      ),
    ].join('\n');
    const blob = new Blob([rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invitara-budget.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
            Planning Tools
          </span>
          <h1 className="text-3xl font-bold tracking-tight">
            Planning the Day
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Checklist, budget, vendors, beverage planner, co-planners &amp; guest gallery controls.
          </p>
        </div>

        <select
          aria-label="Select event"
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm font-medium"
        >
          {events.map((evt) => (
            <option key={evt.id} value={evt.id}>
              {evt.title}
            </option>
          ))}
        </select>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'checklist', label: 'Task Checklist', icon: CheckSquare },
            { id: 'budget', label: 'Budget & Deposits', icon: Wallet },
            { id: 'vendors', label: 'Vendor List', icon: Store },
            { id: 'liquor', label: 'Liquor & Drinks', icon: Wine },
            { id: 'coplanners', label: 'Co-Planners', icon: Users },
            { id: 'gallery', label: 'Guest Gallery Controls', icon: ImageIcon },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                  : 'bg-card border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Checklist */}
      {tab === 'checklist' && (
        <div className="rounded-2xl border border-border bg-card p-6 space-y-5 shadow-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!selectedEventId || !taskTitle.trim()) return;
              await invitaraApi.createTask(selectedEventId, {
                title: taskTitle.trim(),
                dueDate: taskDue || undefined,
              });
              setTaskTitle('');
              setTaskDue('');
              reloadBundle();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add planning task (e.g. Confirm DJ playlist)..."
              className="flex-1"
            />
            <Input
              type="date"
              value={taskDue}
              onChange={(e) => setTaskDue(e.target.value)}
              className="sm:w-44"
            />
            <Button type="submit">
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Task
            </Button>
          </form>

          <ul className="divide-y divide-border">
            {tasks.map((t) => (
              <li
                key={t.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <label className="flex items-center gap-3 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={async (e) => {
                      await invitaraApi.toggleTask(
                        selectedEventId,
                        t.id,
                        e.target.checked,
                      );
                      reloadBundle();
                    }}
                    className="h-4 w-4 rounded"
                  />
                  <span
                    className={`text-sm font-medium ${
                      t.completed ? 'line-through text-muted-foreground' : ''
                    }`}
                  >
                    {t.title}
                  </span>
                </label>
                <div className="flex items-center gap-3">
                  {t.dueDate && (
                    <span className="text-xs text-muted-foreground font-mono">
                      {t.dueDate.slice(0, 10)}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`Delete task ${t.title}`}
                    onClick={async () => {
                      await invitaraApi.deleteTask(selectedEventId, t.id);
                      reloadBundle();
                    }}
                    className="text-muted-foreground hover:text-destructive cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Budget */}
      {tab === 'budget' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">Estimated Total</p>
              <p className="text-2xl font-bold font-mono mt-1">
                ${totalEst.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">Actual Cost</p>
              <p className="text-2xl font-bold font-mono mt-1">
                ${totalAct.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Deposits Paid</p>
                <p className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                  ${totalDep.toLocaleString()}
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={exportBudgetCsv}>
                <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
                CSV
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!selectedEventId || !budgetTitle.trim()) return;
                await invitaraApi.createBudgetItem(selectedEventId, {
                  title: budgetTitle.trim(),
                  estimatedAmount: Number(budgetEst) || 0,
                  actualAmount: Number(budgetAct) || 0,
                  depositPaid: Number(budgetDep) || 0,
                });
                setBudgetTitle('');
                setBudgetEst('');
                setBudgetAct('');
                setBudgetDep('');
                reloadBundle();
              }}
              className="grid gap-3 sm:grid-cols-5"
            >
              <Input
                value={budgetTitle}
                onChange={(e) => setBudgetTitle(e.target.value)}
                placeholder="Expense title"
                className="sm:col-span-2"
              />
              <Input
                type="number"
                value={budgetEst}
                onChange={(e) => setBudgetEst(e.target.value)}
                placeholder="Estimated ($)"
              />
              <Input
                type="number"
                value={budgetAct}
                onChange={(e) => setBudgetAct(e.target.value)}
                placeholder="Actual ($)"
              />
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={budgetDep}
                  onChange={(e) => setBudgetDep(e.target.value)}
                  placeholder="Deposit ($)"
                />
                <Button type="submit" size="icon" aria-label="Add expense">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </form>

            <div className="divide-y divide-border">
              {budgetItems.map((b) => (
                <div
                  key={b.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold">{b.title}</p>
                    <p className="text-xs text-muted-foreground">{b.category}</p>
                  </div>
                  <div className="flex items-center gap-5 font-mono text-xs">
                    <span>Est: ${b.estimatedAmount.toLocaleString()}</span>
                    <span>Act: ${b.actualAmount.toLocaleString()}</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Dep: ${b.depositPaid.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${b.title}`}
                      onClick={async () => {
                        await invitaraApi.deleteBudgetItem(selectedEventId, b.id);
                        reloadBundle();
                      }}
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Vendors */}
      {tab === 'vendors' && (
        <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!selectedEventId || !vendorName.trim()) return;
              await invitaraApi.createVendor(selectedEventId, {
                name: vendorName.trim(),
                category: vendorCat,
                phone: vendorPhone.trim() || undefined,
              });
              setVendorName('');
              setVendorPhone('');
              reloadBundle();
            }}
            className="grid gap-3 sm:grid-cols-4"
          >
            <Input
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              placeholder="Supplier / Vendor name"
            />
            <Input
              value={vendorCat}
              onChange={(e) => setVendorCat(e.target.value)}
              placeholder="Category (Florals, DJ...)"
            />
            <Input
              value={vendorPhone}
              onChange={(e) => setVendorPhone(e.target.value)}
              placeholder="Contact phone"
            />
            <Button type="submit">Add Vendor</Button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            {vendors.map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-border p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                    {v.category}
                  </span>
                  <p className="font-bold text-sm mt-1.5">{v.name}</p>
                  {v.phone && (
                    <p className="text-xs text-muted-foreground">{v.phone}</p>
                  )}
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                    {v.status}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${v.name}`}
                  onClick={async () => {
                    await invitaraApi.deleteVendor(selectedEventId, v.id);
                    reloadBundle();
                  }}
                  className="text-muted-foreground hover:text-destructive cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Liquor & Beverage Calculator */}
      {tab === 'liquor' && (
        <div className="rounded-2xl border border-border bg-card p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold">Liquor &amp; Beverage Planner</h2>
            <p className="text-xs text-muted-foreground">
              Work out exact bottles and cases needed from your confirmed or invited headcount.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="liq-guests">Total Guests</Label>
              <Input
                id="liq-guests"
                type="number"
                min={10}
                value={liquorGuests}
                onChange={(e) => setLiquorGuests(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="liq-pct">Guests Drinking Alcohol (%)</Label>
              <Input
                id="liq-pct"
                type="number"
                min={0}
                max={100}
                value={drinkerPct}
                onChange={(e) => setDrinkerPct(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="liq-hrs">Event Duration (Hours)</Label>
              <Input
                id="liq-hrs"
                type="number"
                min={1}
                max={12}
                value={hoursCount}
                onChange={(e) => setHoursCount(Number(e.target.value) || 1)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-5">
            {[
              { label: 'Spirits (750ml)', value: `${spiritsBottles} bottles` },
              { label: 'Wine (750ml)', value: `${wineBottles} bottles` },
              { label: 'Champagne Toast', value: `${champagneBottles} bottles` },
              { label: 'Beer (24-pk)', value: `${beerCases} cases` },
              { label: 'Mixers & Soft Drinks', value: `${softDrinkLitres} L` },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-border bg-accent/30 p-4 text-center"
              >
                <p className="text-xs text-muted-foreground">{card.label}</p>
                <p className="text-xl font-bold font-mono text-primary mt-1">
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Co-Planners */}
      {tab === 'coplanners' && (
        <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!selectedEventId || !cpName.trim() || !cpEmail.trim()) return;
              await invitaraApi.createCoPlanner(selectedEventId, {
                name: cpName.trim(),
                email: cpEmail.trim(),
                roleLabel: cpRole,
                permissions: {
                  invitation: 'edit',
                  guests: 'edit',
                  seating: 'edit',
                  planning: 'view',
                },
              });
              setCpName('');
              setCpEmail('');
              notify({ tone: 'success', title: 'Co-planner invited' });
              reloadBundle();
            }}
            className="grid gap-3 sm:grid-cols-4"
          >
            <Input
              value={cpName}
              onChange={(e) => setCpName(e.target.value)}
              placeholder="Name"
              required
            />
            <Input
              type="email"
              value={cpEmail}
              onChange={(e) => setCpEmail(e.target.value)}
              placeholder="Email address"
              required
            />
            <Input
              value={cpRole}
              onChange={(e) => setCpRole(e.target.value)}
              placeholder="Role (Sister, Planner...)"
            />
            <Button type="submit">Invite Co-Planner</Button>
          </form>

          <div className="space-y-3">
            {coPlanners.map((cp) => (
              <div
                key={cp.id}
                className="rounded-xl border border-border p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-sm">{cp.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {cp.email} · {cp.roleLabel}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {Object.entries(cp.permissions).map(([tool, access]) => (
                    <span
                      key={tool}
                      className="rounded-full border border-border bg-muted px-2.5 py-0.5 capitalize"
                    >
                      {tool}: <strong>{access}</strong>
                    </span>
                  ))}
                  <button
                    type="button"
                    aria-label={`Remove ${cp.name}`}
                    onClick={async () => {
                      await invitaraApi.deleteCoPlanner(selectedEventId, cp.id);
                      reloadBundle();
                    }}
                    className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Guest Photo Gallery Moderation */}
      {tab === 'gallery' && (
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold">Guest Photo Moderation</h2>
              <p className="text-xs text-muted-foreground">
                Approve guest-uploaded celebration photos before they appear on the live invitation.
              </p>
            </div>
          </div>

          {guestPhotos.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No guest photos uploaded yet. Guests can share photos from the live invitation page.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {guestPhotos.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-border overflow-hidden bg-background"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.imageUrl}
                    alt={p.caption || p.uploaderName}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{p.uploaderName}</p>
                      {p.caption && (
                        <p className="text-[11px] text-muted-foreground truncate">
                          {p.caption}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      size="xs"
                      variant={p.approved ? 'secondary' : 'default'}
                      onClick={async () => {
                        await invitaraApi.togglePhotoApproval(
                          selectedEventId,
                          p.id,
                          !p.approved,
                        );
                        reloadBundle();
                      }}
                    >
                      {p.approved ? 'Approved' : 'Approve'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

