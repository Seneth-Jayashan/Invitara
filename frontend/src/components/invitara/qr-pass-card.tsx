'use client';

import { Download, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { CopyButton } from './copy-button';

interface QrPassCardProps {
  eventTitle: string;
  guestName: string;
  partySize: number;
  signedPassToken: string;
  qrDataUrl: string;
  venueName?: string | null;
  startsAt?: string;
}

export function QrPassCard({
  eventTitle,
  guestName,
  partySize,
  signedPassToken,
  qrDataUrl,
  venueName,
  startsAt,
}: QrPassCardProps) {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `invitara-pass-${guestName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.click();
  };

  return (
    <div className="rounded-2xl border border-border bg-card text-card-foreground shadow-xl overflow-hidden max-w-sm mx-auto">
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 px-5 py-4 text-white flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-blue-200 font-semibold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Verified Entry Pass
          </div>
          <p className="font-semibold text-sm mt-1 line-clamp-1">{eventTitle}</p>
        </div>
        <ShieldCheck className="h-6 w-6 text-emerald-400 shrink-0" aria-hidden="true" />
      </div>

      <div className="p-5 flex flex-col items-center text-center gap-4">
        <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt={`QR entry pass for ${guestName}`}
            width={192}
            height={192}
            className="h-48 w-48 block"
          />
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-bold tracking-tight">{guestName}</h3>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Admits {partySize} {partySize === 1 ? 'Guest' : 'Guests'}
          </div>
          {venueName && (
            <p className="text-xs text-muted-foreground pt-1">{venueName}</p>
          )}
          {startsAt && (
            <p className="text-xs text-muted-foreground">
              {new Date(startsAt).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          )}
        </div>

        <div className="w-full rounded-xl bg-muted/60 border border-border px-3 py-2 flex items-center justify-between gap-2">
          <code className="text-[11px] font-mono truncate text-muted-foreground">
            {signedPassToken}
          </code>
          <CopyButton
            value={signedPassToken}
            ariaLabel="Copy pass code"
            variant="ghost"
            className="shrink-0"
          />
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Save QR Pass Image
        </button>
      </div>
    </div>
  );
}

