'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Eye,
  PlusCircle,
  QrCode,
  Sparkles,
  Users,
} from 'lucide-react';
import { invitaraApi } from '@/lib/invitara/api';
import { getInvitationTheme } from '@/lib/invitara/themes';
import type { DashboardOverview } from '@/lib/invitara/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CopyButton } from '@/components/invitara/copy-button';

export default function DashboardPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [mode, setMode] = useState<'api' | 'local'>('local');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    invitaraApi
      .getOverview()
      .then((res) => {
        if (!active) return;
        setMode(res.mode);
        setOverview(res.data);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = overview?.summary ?? {
    totalEvents: 0,
    publishedEvents: 0,
    totalGuests: 0,
    totalResponded: 0,
    confirmedHeadcount: 0,
    checkedInCount: 0,
    totalViews: 0,
  };

  const responseRate =
    summary.totalGuests > 0
      ? Math.round((summary.totalResponded / summary.totalGuests) * 100)
      : 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  mode === 'api' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {mode === 'api' ? 'Connected to API' : 'Interactive Studio Mode'}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time telemetry across your invitations, RSVPs, and venue check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/guests"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            Door Check-In
          </Link>
          <Link
            href="/dashboard/invitations/new"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-sm transition-colors"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Invitation
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Invitations
            </CardTitle>
            <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              {loading ? '—' : summary.totalEvents}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {summary.publishedEvents} published live
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Confirmed Headcount
            </CardTitle>
            <Users className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              {loading ? '—' : summary.confirmedHeadcount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From {summary.totalGuests} invited ({responseRate}% response rate)
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Invitation Views
            </CardTitle>
            <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              {loading ? '—' : summary.totalViews.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Unique &amp; repeat card opens
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Checked In at Door
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              {loading ? '—' : summary.checkedInCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Verified via signed QR passes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>
                Live RSVP velocity and quick studio shortcuts.
              </CardDescription>
            </div>
            <Link
              href="/dashboard/invitations"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {!loading && (!overview || overview.upcomingEvents.length === 0) && (
              <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-3">
                <Sparkles className="h-8 w-8 text-primary mx-auto" aria-hidden="true" />
                <p className="text-sm font-medium">No upcoming events yet</p>
                <Link
                  href="/dashboard/invitations/new"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
                >
                  Create your first invitation
                </Link>
              </div>
            )}

            {overview?.upcomingEvents.map((evt) => {
              const theme = getInvitationTheme(evt.themeId);
              const stats = evt.stats;
              const fillPct =
                evt.maxCapacity && stats
                  ? Math.min(
                      100,
                      Math.round((stats.confirmedHeadcount / evt.maxCapacity) * 100),
                    )
                  : null;
              const publicPath = `/i/${evt.slug}`;
              const shareUrl =
                typeof window !== 'undefined'
                  ? `${window.location.origin}${publicPath}`
                  : publicPath;

              return (
                <div
                  key={evt.id}
                  className="rounded-xl border border-border bg-background/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: theme.swatchColor }}
                        aria-hidden="true"
                      />
                      <Link
                        href={`/dashboard/invitations/${evt.id}`}
                        className="font-semibold text-sm hover:underline truncate"
                      >
                        {evt.title}
                      </Link>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {evt.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(evt.startsAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      {evt.venueName ? `· ${evt.venueName}` : ''}
                    </p>
                    {stats && (
                      <div className="flex items-center gap-3 text-xs text-muted-foreground pt-0.5">
                        <span className="font-medium text-foreground">
                          {stats.confirmedHeadcount} attending
                        </span>
                        <span>{stats.pending} pending</span>
                        {fillPct !== null && <span>{fillPct}% capacity</span>}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <CopyButton
                      value={shareUrl}
                      label="Copy link"
                      ariaLabel={`Copy public link for ${evt.title}`}
                    />
                    <Link
                      href={publicPath}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted min-h-8"
                    >
                      Live
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
              Recent Activity
            </CardTitle>
            <CardDescription>
              Live stream of RSVPs, check-ins, and publishes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!loading && (!overview || overview.recentActivity.length === 0) ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                Activity appears here as guests view and RSVP.
              </p>
            ) : (
              <ul className="space-y-3">
                {overview?.recentActivity.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 text-sm border-b border-border/60 last:border-0 pb-3 last:pb-0"
                  >
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug">
                        {item.summary}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(item.createdAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
