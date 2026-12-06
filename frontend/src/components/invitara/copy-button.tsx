'use client';

import { useRef, useState } from 'react';
import { Check, Copy, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CopyButtonProps {
  value: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
  variant?: 'default' | 'ghost' | 'outline';
}

export function CopyButton({
  value,
  label,
  ariaLabel = 'Copy to clipboard',
  className,
  variant = 'outline',
}: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [liveText, setLiveText] = useState('');
  const timerRef = useRef<number | null>(null);
  const lastMsgRef = useRef('');

  const handleCopy = async () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);

    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = false;
    }

    let message = ok ? 'Copied' : 'Copy failed';
    if (message === lastMsgRef.current) {
      message += '\u00A0';
    }
    lastMsgRef.current = message;

    setStatus(ok ? 'copied' : 'failed');
    setLiveText(message);

    timerRef.current = window.setTimeout(() => {
      setStatus('idle');
      setLiveText('');
    }, 2000);
  };

  const baseStyles =
    variant === 'ghost'
      ? 'hover:bg-muted text-muted-foreground hover:text-foreground'
      : variant === 'default'
        ? 'bg-primary text-primary-foreground hover:bg-primary/90'
        : 'border border-border bg-background hover:bg-muted text-foreground';

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label ? undefined : ariaLabel}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium min-h-8 min-w-8 transition-colors cursor-pointer',
          baseStyles,
          className,
        )}
      >
        {status === 'copied' ? (
          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        ) : status === 'failed' ? (
          <AlertTriangle className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {label && <span>{status === 'copied' ? 'Copied' : label}</span>}
      </button>
      <span
        role="status"
        className={cn(
          'pointer-events-none ml-1.5 text-xs font-medium transition-opacity duration-150',
          status === 'idle' ? 'opacity-0 sr-only' : 'opacity-100',
          status === 'failed' ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400',
        )}
      >
        {liveText}
      </span>
    </span>
  );
}

