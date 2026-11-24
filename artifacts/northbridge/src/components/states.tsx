import { AlertTriangle, RotateCw, Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className}`} />;
}

export function ErrorState({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-accent/25 bg-accent/5 p-6 flex flex-col sm:flex-row sm:items-center gap-4" data-testid="state-error">
      <div className="h-10 w-10 rounded-full bg-accent/10 text-accent grid place-items-center shrink-0">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">The demo API did not respond. Your data is safe; try again.</p>
      </div>
      <button onClick={onRetry} data-testid="button-retry" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 active:scale-[.98] transition">
        <RotateCw className="h-4 w-4" /> Retry
      </button>
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-input bg-card/60 grid-paper px-6 py-14 text-center" data-testid="state-empty">
      <div className="mx-auto h-12 w-12 rounded-full border bg-card grid place-items-center text-muted-foreground mb-4">
        <Inbox className="h-5 w-5" />
      </div>
      <p className="font-display text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{children}</p>;
}
