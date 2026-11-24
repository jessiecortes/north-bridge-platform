import { useState } from 'react';
import {
  useCreatePlacement,
  useListCohort,
  useUpdateCohortDecision,
  type PlacementInput,
  type PlacementInputTrack,
  type DecisionInputDecision,
  type CohortMember,
} from '@workspace/api-client-react';
import { Check, Loader2, ShieldCheck, Calculator } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { REFRESH, cad, decisionMonth, TRACKS, useInvalidateAll } from '@/lib/nb';
import { EmptyState, ErrorState, Eyebrow, SkeletonBlock } from '@/components/states';

export default function EmployerPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-14">
      <Eyebrow>Startup Employer Portal</Eyebrow>
      <h1 className="font-display text-4xl md:text-5xl font-extrabold mt-2 max-w-3xl leading-[1.05]">Hire your next permanent teammate, with guardrails built in.</h1>
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr] items-start">
        <PostForm />
        <Estimator />
      </div>
      <CohortTracker />
    </div>
  );
}

type Errors = Partial<Record<keyof PlacementInput, string>>;
const empty = { role: '', company: '', location: '', track: 'Software & Data' as PlacementInputTrack, duration: 12, salary: 55000, mentor: '', project: '', commitment: false, funding: '' };

function Field({ label, error, children, hint }: { label: string; error?: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error ? <span className="mt-1 block text-xs text-accent">{error}</span> : hint ? <span className="mt-1 block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}
const inputCls = 'w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-ring/40 focus:border-ring';

function PostForm() {
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const create = useCreatePlacement();
  const invalidate = useInvalidateAll();
  const { toast } = useToast();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));

  const done = [f.mentor.trim().length >= 5, f.project.trim().length >= 20, f.commitment];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Errors = {};
    if (f.role.trim().length < 3) er.role = 'Role title needs at least 3 characters.';
    if (f.company.trim().length < 2) er.company = 'Company name required.';
    if (f.location.trim().length < 2) er.location = 'Location required, e.g. Halifax, NS.';
    if (!(f.duration >= 8 && f.duration <= 12)) er.duration = 'Placements run 8 to 12 months.';
    if (!(f.salary >= 45000 && f.salary <= 200000)) er.salary = 'Salary must be between $45,000 and $200,000.';
    if (!done[0]) er.mentor = 'Name and title required, e.g. "Priya Shah, CTO".';
    if (!done[1]) er.project = 'Describe the scoped deliverable (20+ characters).';
    if (!f.commitment) er.commitment = 'Required before publishing.';
    setErrors(er);
    if (Object.keys(er).length) return;
    const data: PlacementInput = { ...f, role: f.role.trim(), company: f.company.trim(), location: f.location.trim(), mentor: f.mentor.trim(), project: f.project.trim(), funding: f.funding.trim() || undefined };
    create.mutate({ data }, {
      onSuccess: (p) => {
        invalidate();
        toast({ title: 'Placement published', description: `${p.role} is now live in the Graduate marketplace.` });
        setF(empty);
      },
      onError: () => toast({ title: 'Publishing failed', description: 'The API rejected the listing. Check fields and retry.', variant: 'destructive' }),
    });
  };

  return (
    <form onSubmit={submit} className="rounded-xl border bg-card p-5 sm:p-7" data-testid="form-post-placement" noValidate>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Post a Guardrailed Placement</h2>
          <p className="text-sm text-muted-foreground mt-1">Publishing unlocks only when all three commitments are complete.</p>
        </div>
        <div className="flex gap-1.5 shrink-0" aria-label={`${done.filter(Boolean).length} of 3 guardrails complete`}>
          {done.map((d, i) => (
            <span key={i} className={`h-7 w-7 rounded-full grid place-items-center text-xs font-mono transition-all ${d ? 'bg-emerald-600 text-white scale-100' : 'bg-muted text-muted-foreground'}`}>
              {d ? <Check className="h-4 w-4" /> : i + 1}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Role title" error={errors.role}><input className={inputCls} value={f.role} onChange={(e) => set('role', e.target.value)} data-testid="input-role" placeholder="Junior Data Analyst" /></Field>
        <Field label="Company" error={errors.company}><input className={inputCls} value={f.company} onChange={(e) => set('company', e.target.value)} data-testid="input-company" placeholder="Tidewater Analytics" /></Field>
        <Field label="Location" error={errors.location}><input className={inputCls} value={f.location} onChange={(e) => set('location', e.target.value)} data-testid="input-location" placeholder="Halifax, NS" /></Field>
        <Field label="Track">
          <select className={inputCls} value={f.track} onChange={(e) => set('track', e.target.value as PlacementInputTrack)} data-testid="select-track">
            {TRACKS.filter((t) => t.value !== 'all').map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Field>
        <Field label="Duration (months)" error={errors.duration}>
          <select className={inputCls} value={f.duration} onChange={(e) => set('duration', Number(e.target.value))} data-testid="select-duration">
            {[8, 9, 10, 11, 12].map((m) => <option key={m} value={m}>{m} months</option>)}
          </select>
        </Field>
        <Field label="Annual salary (CAD)" error={errors.salary}><input type="number" className={`${inputCls} font-mono`} value={f.salary} onChange={(e) => set('salary', Number(e.target.value))} data-testid="input-salary" /></Field>
        <div className="sm:col-span-2">
          <Field label="Funding note (optional)" hint="e.g. NRC IRAP YEP Eligible. Only state funding you have applied for."><input className={inputCls} value={f.funding} onChange={(e) => set('funding', e.target.value)} data-testid="input-funding" /></Field>
        </div>
      </div>

      <div className="mt-6 rounded-lg border-l-4 border-accent bg-muted/50 p-4 sm:p-5 space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Mandatory commitments</p>
        <Field label="1. Named mentor — name & title" error={errors.mentor}><input className={inputCls} value={f.mentor} onChange={(e) => set('mentor', e.target.value)} data-testid="input-mentor" placeholder="Priya Shah, CTO" /></Field>
        <Field label="2. Scoped deliverable & portfolio outcome" error={errors.project}>
          <textarea rows={3} className={inputCls} value={f.project} onChange={(e) => set('project', e.target.value)} data-testid="input-project" placeholder="Ship a churn-prediction dashboard used weekly by the sales team..." />
        </Field>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={f.commitment} onChange={(e) => set('commitment', e.target.checked)} className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" data-testid="checkbox-commitment" />
          <span className="text-sm">
            <span className="font-medium">3. We commit to delivering a formal permanent employment decision by Month {decisionMonth(f.duration)}</span>
            <span className="block text-muted-foreground text-xs mt-0.5">Month 10, or before the placement ends if it is shorter.</span>
            {errors.commitment && <span className="block text-xs text-accent mt-1">{errors.commitment}</span>}
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={create.isPending || !done.every(Boolean)}
        data-testid="button-publish"
        className="mt-6 w-full inline-flex justify-center items-center gap-2 rounded-md bg-primary text-primary-foreground py-3 font-medium transition active:scale-[.99] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {done.every(Boolean) ? 'Publish placement' : `Complete ${3 - done.filter(Boolean).length} more commitment${3 - done.filter(Boolean).length === 1 ? '' : 's'} to publish`}
      </button>
    </form>
  );
}

function Estimator() {
  const [salary, setSalary] = useState(52000);
  const [months, setMonths] = useState(12);
  const prorated = (salary * months) / 12;
  const subsidy = Math.min(30000, prorated * 0.5);
  const net = (prorated - subsidy) / months;
  const pct = subsidy / prorated;

  return (
    <aside className="rounded-xl bg-primary text-primary-foreground p-5 sm:p-7 lg:sticky lg:top-24 navy-grid" data-testid="widget-estimator">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-foreground/60 flex items-center gap-1.5"><Calculator className="h-3.5 w-3.5" /> NRC IRAP YEP Co-Funding Estimator</p>
      <div className="mt-6 space-y-6">
        <div>
          <div className="flex justify-between text-sm"><span>Annual salary</span><span className="font-mono font-semibold" data-testid="text-est-salary">{cad(salary)}</span></div>
          <Slider className="mt-3" min={45000} max={65000} step={500} value={[salary]} onValueChange={(v) => setSalary(v[0])} data-testid="slider-salary" />
        </div>
        <div>
          <div className="flex justify-between text-sm"><span>Placement length</span><span className="font-mono font-semibold" data-testid="text-est-months">{months} months</span></div>
          <Slider className="mt-3" min={8} max={12} step={1} value={[months]} onValueChange={(v) => setMonths(v[0])} data-testid="slider-months" />
        </div>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-px rounded-lg overflow-hidden bg-primary-foreground/15">
        <div className="bg-primary p-4"><p className="text-xs text-primary-foreground/60">Prorated salary</p><p className="font-mono text-lg font-semibold mt-1">{cad(prorated)}</p></div>
        <div className="bg-primary p-4"><p className="text-xs text-primary-foreground/60">Est. subsidy offset</p><p className="font-mono text-lg font-semibold mt-1 text-emerald-300" data-testid="text-est-subsidy">{cad(subsidy)}</p></div>
      </div>
      <div className="mt-px rounded-lg bg-card text-card-foreground p-5">
        <p className="text-xs text-muted-foreground">Estimated net monthly startup cost</p>
        <p className="font-display text-4xl font-extrabold mt-1" data-testid="text-est-net">{cad(net)}<span className="text-base font-medium text-muted-foreground">/mo</span></p>
        <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden"><div className="h-full bg-emerald-600 origin-left transition-transform duration-300" style={{ transform: `scaleX(${pct})` }} /></div>
        <p className="mt-1.5 text-xs text-muted-foreground">{Math.round(pct * 100)}% of prorated salary potentially offset</p>
      </div>
      <div className="mt-5 text-xs text-primary-foreground/60 space-y-1.5">
        <p className="font-medium text-primary-foreground/80">Assumptions</p>
        <p>Subsidy = min($30,000, 50% of prorated salary). Net monthly = (prorated salary − subsidy) ÷ months. Excludes benefits and payroll costs.</p>
        <p>Illustrative estimate of potential eligibility for innovative SMEs under 500 staff. Not a guarantee of funding; NRC IRAP determines eligibility and amounts.</p>
      </div>
    </aside>
  );
}

const DECISIONS: DecisionInputDecision[] = ['Extend Full-Time Offer', 'Complete with Portfolio Reference'];

function CohortTracker() {
  const cohort = useListCohort({ query: REFRESH });
  const update = useUpdateCohortDecision();
  const invalidate = useInvalidateAll();
  const { toast } = useToast();
  const [pending, setPending] = useState<{ m: CohortMember; d: DecisionInputDecision } | null>(null);

  const confirm = () => {
    if (!pending) return;
    const { m, d } = pending;
    update.mutate({ id: m.id, data: { decision: d } }, {
      onSuccess: () => { invalidate(); toast({ title: 'Decision recorded', description: `${m.name}: ${d}` }); setPending(null); },
      onError: () => { toast({ title: 'Could not save decision', variant: 'destructive' }); setPending(null); },
    });
  };

  return (
    <section className="mt-14" data-testid="section-cohort">
      <Eyebrow>Active Cohort Tracker</Eyebrow>
      <h2 className="font-display text-3xl font-bold mt-1">Current placements</h2>
      <div className="mt-6">
        {cohort.isLoading ? (
          <div className="space-y-2">{[0, 1, 2].map((i) => <SkeletonBlock key={i} className="h-16" />)}</div>
        ) : cohort.isError ? (
          <ErrorState title="Couldn't load the cohort" onRetry={() => cohort.refetch()} />
        ) : !cohort.data?.length ? (
          <EmptyState title="No active placements yet" body="Once a graduate starts a placement, weekly check-ins and milestones appear here." />
        ) : (
          <div className="rounded-xl border bg-card overflow-x-auto">
            <table className="w-full text-sm min-w-[820px]">
              <thead className="text-left text-muted-foreground border-b bg-muted/40">
                <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:font-medium">
                  <th>Graduate</th><th>Mentor</th><th>Month</th><th>Check-in</th><th className="w-48">Portfolio milestones</th><th>Month 10 Conversion Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {cohort.data.map((m) => {
                  const decided = DECISIONS.includes(m.decision as DecisionInputDecision);
                  return (
                    <tr key={m.id} className="[&>td]:px-4 [&>td]:py-4 align-middle hover:bg-muted/30 transition-colors" data-testid={`row-cohort-${m.id}`}>
                      <td><p className="font-medium">{m.name}</p><p className="text-xs text-muted-foreground">{m.role} · {m.company}</p></td>
                      <td className="text-muted-foreground">{m.mentor}</td>
                      <td className="font-mono">{m.month}</td>
                      <td>
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${m.checkIn === 'Green' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`} data-testid={`status-checkin-${m.id}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${m.checkIn === 'Green' ? 'bg-emerald-600' : 'bg-amber-500'}`} />{m.checkIn}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary origin-left" style={{ transform: `scaleX(${Math.min(100, m.progress) / 100})` }} /></div>
                          <span className="font-mono text-xs w-9 text-right">{m.progress}%</span>
                        </div>
                      </td>
                      <td>
                        {decided ? (
                          <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium border ${m.decision === DECISIONS[0] ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'}`} data-testid={`status-decision-${m.id}`}>{m.decision}</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            <button onClick={() => setPending({ m, d: DECISIONS[0] })} className="rounded-md bg-primary text-primary-foreground px-2.5 py-1.5 text-xs font-medium active:scale-[.97] transition" data-testid={`button-offer-${m.id}`}>Extend Full-Time Offer</button>
                            <button onClick={() => setPending({ m, d: DECISIONS[1] })} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-muted active:scale-[.97] transition" data-testid={`button-reference-${m.id}`}>Complete with Portfolio Reference</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">{pending?.d}?</AlertDialogTitle>
            <AlertDialogDescription>Save this hiring decision for {pending?.m.name} in the shared demo cohort. No email or offer is sent.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-decision">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); confirm(); }} disabled={update.isPending} data-testid="button-confirm-decision">
              {update.isPending ? 'Saving...' : 'Confirm decision'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
