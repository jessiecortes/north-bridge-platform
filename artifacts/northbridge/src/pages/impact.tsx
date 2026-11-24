import { useGetImpact } from '@workspace/api-client-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, LabelList } from 'recharts';
import { REFRESH } from '@/lib/nb';
import { ErrorState, Eyebrow, SkeletonBlock } from '@/components/states';

const NAVY = 'hsl(222 52% 22%)';
const SLATE = 'hsl(215 20% 65%)';
const RED = 'hsl(356 72% 50%)';
const tip = { contentStyle: { borderRadius: 8, border: '1px solid hsl(215 25% 86%)', fontSize: 12 }, formatter: (v: number) => `${v}%` };

function Tag({ tone, children }: { tone: 'red' | 'slate' | 'amber'; children: React.ReactNode }) {
  const c = { red: 'bg-red-50 text-red-800 border-red-200', slate: 'bg-muted text-muted-foreground border-border', amber: 'bg-amber-50 text-amber-800 border-amber-200' }[tone];
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${c}`}>{children}</span>;
}

export default function ImpactPage() {
  const q = useGetImpact({ query: REFRESH });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-14">
      <Eyebrow>Program Impact & Retention Dashboard</Eyebrow>
      <h1 className="font-display text-4xl md:text-5xl font-extrabold mt-2 max-w-3xl leading-[1.05]">Keeping Canada's STEM talent in Canada starts with a first job.</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">Targets and benchmarks below are program goals, not achieved results. The pilot evaluation chart is illustrative demo data.</p>

      {q.isLoading ? (
        <div className="mt-10 grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <SkeletonBlock key={i} className="h-36" />)}<SkeletonBlock className="h-80 md:col-span-2" /><SkeletonBlock className="h-80 md:col-span-2" /></div>
      ) : q.isError || !q.data ? (
        <div className="mt-10"><ErrorState title="Couldn't load impact metrics" onRetry={() => q.refetch()} /></div>
      ) : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-primary text-primary-foreground p-5 navy-grid" data-testid="kpi-cohort">
              <p className="text-xs text-primary-foreground/60">Target cohort</p>
              <p className="font-display text-xl font-bold mt-3 leading-tight">Non-Co-op Canadian STEM Graduates</p>
            </div>
            <div className="rounded-xl border bg-card p-5" data-testid="kpi-conversion">
              <div className="flex justify-between items-start gap-2"><p className="text-xs text-muted-foreground">Pilot conversion-to-permanent</p><Tag tone="amber">Target</Tag></div>
              <p className="font-display text-5xl font-extrabold mt-2">{q.data.conversionTarget}%</p>
              <p className="text-xs text-muted-foreground mt-1">Goal, not yet achieved</p>
            </div>
            <div className="rounded-xl border bg-card p-5" data-testid="kpi-retention">
              <div className="flex justify-between items-start gap-2"><p className="text-xs text-muted-foreground">12-month Canadian retention</p><Tag tone="amber">Benchmark</Tag></div>
              <p className="font-display text-5xl font-extrabold mt-2">{q.data.retentionBenchmark}%</p>
              <p className="text-xs text-muted-foreground mt-1">vs. 86% StatCan CS and 84% top-tier STEM 3-year baseline (supplied, unverified). Not yet achieved.</p>
            </div>
            <div className="rounded-xl border bg-card p-5 grid grid-cols-2 gap-3" data-testid="kpi-live">
              <div><p className="text-xs text-muted-foreground">Active placements</p><p className="font-display text-4xl font-extrabold mt-2" data-testid="text-active-placements">{q.data.activePlacements}</p></div>
              <div><p className="text-xs text-muted-foreground">Applications</p><p className="font-display text-4xl font-extrabold mt-2" data-testid="text-applications">{q.data.submittedApplications}</p></div>
              <p className="col-span-2 text-xs text-muted-foreground">Live demo counts, refreshed every 30s</p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border bg-card p-5 sm:p-6" data-testid="chart-baseline">
              <div className="flex flex-wrap gap-2 mb-2"><Tag tone="slate">User-provided</Tag><Tag tone="slate">Unverified</Tag></div>
              <h2 className="font-display text-lg font-bold leading-snug">Canadian 3-Year Post-Grad Tax-Filing Retention (StatCan Baseline)</h2>
              <div className="h-72 mt-4">
                <ResponsiveContainer>
                  <BarChart data={q.data.baseline} margin={{ top: 20, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="hsl(215 25% 90%)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} tickLine={false} />
                    <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip {...tip} cursor={{ fill: 'hsl(215 28% 93%)' }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="value" name="Retained in Canada (3 yr)" fill={NAVY} radius={[4, 4, 0, 0]}>
                      <LabelList dataKey="value" position="top" formatter={(v: number) => `${v}%`} style={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-3">Figures supplied in the project brief and attributed to Statistics Canada; pending verification.</p>
            </section>

            <section className="rounded-xl border bg-card p-5 sm:p-6" data-testid="chart-evaluation">
              <div className="flex flex-wrap gap-2 mb-2"><Tag tone="red">Illustrative demo</Tag><Tag tone="slate">Not study findings</Tag></div>
              <h2 className="font-display text-lg font-bold leading-snug">Quasi-Experimental Pilot Evaluation (12 Months Post-Placement)</h2>
              <div className="h-72 mt-4">
                <ResponsiveContainer>
                  <BarChart data={q.data.evaluation} margin={{ top: 20, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="hsl(215 25% 90%)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} />
                    <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip {...tip} cursor={{ fill: 'hsl(215 28% 93%)' }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="participants" name="NorthBridge cohort participants" fill={RED} radius={[4, 4, 0, 0]}>
                      <LabelList dataKey="participants" position="top" formatter={(v: number) => `${v}%`} style={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
                    </Bar>
                    <Bar dataKey="control" name="Matched control (non-participating eligible grads)" fill={SLATE} radius={[4, 4, 0, 0]}>
                      <LabelList dataKey="control" position="top" formatter={(v: number) => `${v}%`} style={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-3">Hypothetical values showing how a future evaluation would be reported. No pilot has been run; these are not outcomes.</p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
