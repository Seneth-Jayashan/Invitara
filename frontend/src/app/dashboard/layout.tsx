'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Armchair,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  Moon,
  PlusCircle,
  Settings,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { setDemoCookie } from '@/lib/invitara/api';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

const navigation = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Templates', href: '/templates', icon: LayoutGrid },
  { name: 'Invitations', href: '/dashboard/invitations', icon: Mail },
  { name: 'Guests & WhatsApp', href: '/dashboard/guests', icon: Users },
  { name: 'Table Seating', href: '/dashboard/seating', icon: Armchair },
  { name: 'Planning Tools', href: '/dashboard/planning', icon: ClipboardCheck },
  { name: 'Billing', href: '/dashboard/billing', icon: CreditCard },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [userLabel, setUserLabel] = useState<string>('Studio Workspace');

  useEffect(() => {
    const saved = window.localStorage.getItem('invitara_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const darkActive = saved ? saved === 'dark' : prefersDark;
    document.documentElement.classList.toggle('dark', darkActive);
    document.documentElement.classList.toggle('theme-dark', darkActive);
    document.documentElement.classList.toggle('theme-light', !darkActive);
    const frameId = window.requestAnimationFrame(() => setIsDark(darkActive));

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (data.user?.email) {
          setUserLabel(data.user.email);
        }
      })
      .catch(() => undefined);
    return () => window.cancelAnimationFrame(frameId);
  }, [supabase]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    window.localStorage.setItem('invitara_theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.classList.toggle('theme-dark', next);
    document.documentElement.classList.toggle('theme-light', !next);
  };

  const handleSignOut = async () => {
    setDemoCookie(false);
    await supabase.auth.signOut().catch(() => undefined);
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {isSidebarOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        aria-label="Workspace navigation"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border transform transition-transform duration-200 ease-out lg:translate-x-0 lg:static flex flex-col ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-sidebar-border">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-xl bg-primary text-primary-foreground inline-flex items-center justify-center font-display text-lg font-bold shadow-xs">
              I
            </span>
            <span className="text-lg font-bold tracking-tight">Invitara</span>
          </Link>
          <button
            type="button"
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 pt-4">
          <Link
            href="/dashboard/invitations/new"
            onClick={() => setIsSidebarOpen(false)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3.5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Invitation
          </Link>
        </div>

        <nav aria-label="Dashboard" className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {navigation.map((item) => {
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setIsSidebarOpen(false)}
                className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <item.icon
                  className={`mr-3 h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-primary'
                      : 'text-muted-foreground group-hover:text-foreground'
                  }`}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border space-y-3">
          <div className="px-2.5 py-1.5 rounded-lg bg-muted/60">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
              Workspace
            </p>
            <p className="text-xs font-medium truncate">{userLabel}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="flex-1"
            >
              {isDark ? (
                <>
                  <Sun className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Light
                </>
              ) : (
                <>
                  <Moon className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Dark
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleSignOut}
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/90 backdrop-blur-md px-4 sm:px-6 lg:hidden">
          <button
            type="button"
            className="p-2 -ml-2 rounded-lg text-foreground hover:bg-muted"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <Link href="/dashboard" className="font-bold tracking-tight">
            Invitara
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2 rounded-lg hover:bg-muted"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
