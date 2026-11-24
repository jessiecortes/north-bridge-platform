import { useMemo, useState } from 'react';
import {
  useListPlacements,
  useListApplications,
  useCreateApplication,
  type Placement,
} from '@workspace/api-client-react';
import { UserRound, FileCode2, CalendarCheck, MapPin, Clock, CheckCircle2, ArrowRight, BadgeCheck, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { REFRESH, cad, decisionMonth, TRACKS, useInvalidateAll } from '@/lib/nb';
import { EmptyState, ErrorState, Eyebrow, SkeletonBlock } from '@/components/states';

const DURATIONS = [
  { value: 0, label: 'Any length' },
  { value: 8, label: '8 months' },
  { value: 10, label: '10 months' },
  { value: 12, label: '12 months' },
];

const GUARDRAILS = [
  { n: '01', icon: UserRound, title: 'Named technical or product mentor', body: 'A real person with a real title, published on every listing before it goes live.' },
  { n: '02', icon: FileCode2, title: 'Scoped 8 to 12 month portfolio project', body: 'A defined deliverable you can show the next employer, whatever happens.' },
  { n: '03', icon: CalendarCheck, title: 'Permanent hiring decision by Month 10', body: 'Or before the placement ends if shorter. No silent endings.' },
];

const PERSONA = { name: 'Alex Rivera', detail: "B.Sc. Computer Science, U of T '26, Non-Co-op Track" };

export default function GraduatePage() {
  const placements = useListPlacements({ query: REFRESH });
  const applications = useListApplications({ query: REFRESH });
  const [track, setTrack] = useState<string>('all');
  const [duration, setDuration] = useState(0);
  const [applyTo, setApplyTo] = useState<Placement | null>(null);

  const filtered = useMemo(
    () =>
      (placements.data ?? []).filter(
        (p) => (track === 'all' || p.track === track) && (duration === 0 || p.duration === duration),
      ),
    [placements.data, track, duration],
  );
  const appByPlacement = useMemo(() => {
    const m = new Map<number, string>();
    (applications.data ?? []).forEach((a) => m.set(a.placementId, a.status));
    return m;
  }, [applications.data]);

  return (
    <div>
      <section className="relative overflow-hidden bg-primary text-primary-foreground navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-14 pb-12 md:pt-20 md:pb-16 relative">
          <div className="rise flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-primary-foreground/60">
            <span className="h-2 w-2 rounded-full bg-accent" /> For Canadian STEM grads who never got a co-op
          </div>
          <h1 className="rise font-display font-extrabold text-4xl sm:text-5xl md:text-6xl leading-[1.02] mt-5 max-w-4xl" style={{ animationDelay: '60ms' }}>
            Your First Career Job in Canada <span className="text-primary-foreground/50">—</span> Mentored, Paid, and{' '}
            <span className="relative whitespace-nowrap">
              Built to Last.
              <span className="absolute left-0 right-0 -bottom-1 h-1.5 bg-accent rounded-full" />
            </span>
          </h1>
          <p className="rise mt-6 max-w-xl text-primary-foreground/70 text-lg" style={{ animationDelay: '120ms' }}>
            Paid 8 to 12 month placements with vetted Canadian startups. Every listing has to clear three guardrails before you ever see it.
          </p>
          <div className="mt-10 grid gap-px md:grid-cols-3 rounded-xl overflow-hidden border border-primary-foreground/10 bg-primary-foreground/10">
            {GUARDRAILS.map((g, i) => (
              <div key={g.n} className="rise bg-primary p-5 md:p-6" style={{ animationDelay: `${180 + i * 70}ms` }} data-testid={`card-guardrail-${g.n}`}>
                <div className="flex items-center justify-between">
                  <g.icon className="h-5 w-5 text-accent" />
                  <span className="font-mono text-xs text-primary-foreground/40">Guardrail {g.n}</span>
                </div>
                <p className="mt-4 font-semibold">{g.title}</p>
                <p className="mt-1 text-sm text-primary-foreground/60">{g.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="flex flex-col lg:flex-row lg:items-end gap-6 justify-between">
          <div>
            <Eyebrow>Placement marketplace</Eyebrow>
            <h2 className="font-display text-3xl font-bold mt-1">Open guardrailed roles</h2>
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by track">
              {TRACKS.map((t) => (
                <Chip key={t.value} active={track === t.value} onClick={() => setTrack(t.value)} testId={`filter-track-${t.value}`}>
                  {t.label}
                </Chip>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by duration">
              {DURATIONS.map((d) => (
                <Chip key={d.value} active={duration === d.value} onClick={() => setDuration(d.value)} testId={`filter-duration-${d.value}`}>
                  {d.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <ApplicationsStrip apps={applications.data ?? []} placements={placements.data ?? []} />

        <div className="mt-8">
          {placements.isLoading ? (
            <div className="grid gap-5 md:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <SkeletonBlock key={i} className="h-72" />
              ))}
            </div>
          ) : placements.isError ? (
            <ErrorState title="Couldn't load placements" onRetry={() => placements.refetch()} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No placements match these filters"
              body="Try another track or duration. New guardrailed roles are published by employers every week."
              action={
                <button className="text-sm font-medium underline underline-offset-4" onClick={() => { setTrack('all'); setDuration(0); }} data-testid="button-clear-filters">
                  Clear filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filtered.map((p, i) => (
                <PlacementCard key={p.id} p={p} status={appByPlacement.get(p.id)} onApply={() => setApplyTo(p)} delay={i * 50} />
              ))}
            </div>
          )}
        </div>
      </section>

      <ApplyDialog placement={applyTo} onClose={() => setApplyTo(null)} />
    </div>
  );
}

function Chip({ active, onClick, children, testId }: { active: boolean; onClick: () => void; children: React.ReactNode; testId: string }) {
  return (
    <button
      onClick={onClick}
      data-testid={testId}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-1.5 text-sm transition-all active:scale-[.97] ${
        active ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:border-primary/40'
      }`}
    >
      {children}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-medium">
      <CheckCircle2 className="h-3.5 w-3.5" /> {status}
    </span>
  );
}

function ApplicationsStrip({ apps, placements }: { apps: { id: number; placementId: number; status: string }[]; placements: Placement[] }) {
  if (!apps.length) return null;
  return (
    <div className="mt-8 rounded-xl border bg-card p-4 sm:p-5" data-testid="section-my-applications">
      <div className="flex items-center justify-between gap-2 mb-3">
        <p className="font-semibold">Your applications <span className="text-muted-foreground font-normal">as {PERSONA.name}</span></p>
        <span className="font-mono text-xs text-muted-foreground">{apps.length} saved</span>
      </div>
      <ul className="divide-y">
        {apps.map((a) => {
          const p = placements.find((x) => x.id === a.placementId);
          return (
            <li key={a.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 justify-between" data-testid={`row-application-${a.id}`}>
              <span className="text-sm">
                <span className="font-medium">{p?.role ?? `Placement #${a.placementId}`}</span>
                {p && <span className="text-muted-foreground"> · {p.company}</span>}
              </span>
              <StatusBadge status={a.status} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PlacementCard({ p, status, onApply, delay }: { p: Placement; status?: string; onApply: () => void; delay: number }) {
  return (
    <article
      className="rise group rounded-xl border bg-card p-5 sm:p-6 flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-14px_hsl(222_52%_16%/.35)]"
      style={{ animationDelay: `${delay}ms` }}
      data-testid={`card-placement-${p.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">{p.track}</p>
          <h3 className="font-display text-xl font-bold mt-1.5 leading-tight">{p.role}</h3>
          <p className="text-sm text-muted-foreground mt-1">{p.company}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-mono font-semibold" data-testid={`text-salary-${p.id}`}>{cad(p.salary)}</p>
          <p className="text-xs text-muted-foreground">per year</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{p.location}</span>
        <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" />{p.duration} months</span>
        {p.funding && <span className="inline-flex items-center gap-1.5 text-emerald-700"><BadgeCheck className="h-4 w-4" />{p.funding}</span>}
      </div>
      <dl className="mt-5 grid gap-3 text-sm border-t pt-4">
        <div className="grid grid-cols-[92px_1fr] gap-2">
          <dt className="text-muted-foreground">Mentor</dt>
          <dd className="font-medium">{p.mentor}</dd>
        </div>
        <div className="grid grid-cols-[92px_1fr] gap-2">
          <dt className="text-muted-foreground">Project</dt>
          <dd>{p.project}</dd>
        </div>
        <div className="grid grid-cols-[92px_1fr] gap-2">
          <dt className="text-muted-foreground">Decision</dt>
          <dd>Permanent hiring decision by Month {decisionMonth(p.duration)}</dd>
        </div>
      </dl>
      <div className="mt-auto pt-5 flex items-center justify-between gap-3">
        {status ? (
          <StatusBadge status={status} />
        ) : (
          <span className="text-xs text-muted-foreground">All 3 guardrails verified</span>
        )}
        {!status && (
          <button
            onClick={onApply}
            data-testid={`button-apply-${p.id}`}
            className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium transition hover:gap-3 active:scale-[.98]"
          >
            1-Click Apply <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}

function ApplyDialog({ placement, onClose }: { placement: Placement | null; onClose: () => void }) {
  const [portfolio, setPortfolio] = useState('https://github.com/alex-rivera-demo');
  const [error, setError] = useState('');
  const create = useCreateApplication();
  const invalidate = useInvalidateAll();
  const { toast } = useToast();

  const submit = () => {
    if (!placement) return;
    const v = portfolio.trim();
    if (!/^https?:\/\/\S+\.\S+/.test(v)) return setError('Enter a valid link starting with https://');
    if (v.length > 500) return setError('Keep the link under 500 characters.');
    setError('');
    create.mutate(
      { data: { placementId: placement.id, portfolio: v } },
      {
        onSuccess: (app) => {
          invalidate();
          toast({ title: app.status, description: `${placement.role} at ${placement.company}` });
          onClose();
        },
        onError: () => setError('Submission failed. Please try again.'),
      },
    );
  };

  return (
    <Dialog open={!!placement} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">1-Click Apply</DialogTitle>
          <DialogDescription>Non-Co-op Verified application for {placement?.role} at {placement?.company}.</DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border bg-muted/60 p-4 flex items-center gap-3">
          <div className="h-11 w-11 rounded-full bg-primary text-primary-foreground grid place-items-center font-display font-bold">AR</div>
          <div className="min-w-0">
            <p className="font-semibold" data-testid="text-persona-name">{PERSONA.name}</p>
            <p className="text-sm text-muted-foreground truncate">{PERSONA.detail}</p>
          </div>
          <span className="ml-auto shrink-0 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium">Verified</span>
        </div>
        <label className="block text-sm font-medium" htmlFor="portfolio">GitHub or portfolio link</label>
        <input
          id="portfolio"
          value={portfolio}
          onChange={(e) => setPortfolio(e.target.value)}
          data-testid="input-portfolio"
          className="w-full rounded-md border border-input bg-card px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-ring/40"
        />
        {error && <p className="text-sm text-accent" data-testid="text-apply-error">{error}</p>}
        <p className="text-xs text-muted-foreground">Demo persona. Submitting saves a sample application to the shared demo; do not use a real personal link.</p>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="rounded-md border px-4 py-2 text-sm hover:bg-muted" data-testid="button-cancel-apply">Cancel</button>
          <button
            onClick={submit}
            disabled={create.isPending}
            data-testid="button-submit-application"
            className="inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2 text-sm font-medium disabled:opacity-60 active:scale-[.98] transition"
          >
            {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Submit application
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
