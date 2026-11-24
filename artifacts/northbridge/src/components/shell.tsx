import { Link, useLocation } from 'wouter';
import { useEffect, type ReactNode } from 'react';
import { GraduationCap, Building2, BarChart3, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const VIEWS = [
  { href: '/', short: 'Graduate', full: 'Graduate Portal (Non-Co-op STEM)', icon: GraduationCap },
  { href: '/employer', short: 'Employer', full: 'Startup Employer Portal', icon: Building2 },
  { href: '/impact', short: 'Impact', full: 'Program Impact & Retention Dashboard', icon: BarChart3 },
];

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
      <rect width="32" height="32" rx="7" fill="hsl(var(--accent))" />
      <path d="M5 22 Q16 8 27 22" stroke="white" strokeWidth="2.4" fill="none" />
      <path d="M5 22h22M10 22v-5M16 22v-8M22 22v-5" stroke="white" strokeWidth="2" />
    </svg>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  useEffect(() => {
    const view = VIEWS.find((v) => v.href === loc);
    document.title = `${view?.full ?? 'Graduate Portal'} | NorthBridge Placements`;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  }, [loc]);
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <div className="bg-primary text-primary-foreground/80 text-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-1.5 flex items-center gap-2">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span data-testid="text-demo-disclosure">Shared public demo. All people, companies and figures are sample data. Do not enter real personal information.</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0" data-testid="link-home">
            <Mark />
            <div className="leading-none hidden sm:block">
              <p className="font-display font-extrabold text-[17px]">NorthBridge</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-0.5">Placements</p>
            </div>
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden lg:block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Demo role</span>
            <nav aria-label="Demo Role Switcher" className="flex rounded-lg border bg-muted p-1" data-testid="nav-role-switcher">
              {VIEWS.map((v) => {
                const active = v.href === '/' ? loc === '/' : loc.startsWith(v.href);
                const Icon = v.icon;
                return (
                  <Tooltip key={v.href}>
                    <TooltipTrigger asChild>
                      <Link
                        href={v.href}
                        aria-label={v.full}
                        aria-current={active ? 'page' : undefined}
                        data-testid={`link-view-${v.short.toLowerCase()}`}
                        className={`flex items-center gap-1.5 rounded-md px-2.5 sm:px-3.5 py-1.5 text-sm font-medium transition-all ${
                          active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-card'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="hidden sm:inline">{v.short}</span>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent>{v.full}</TooltipContent>
                  </Tooltip>
                );
              })}
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 grid gap-6 md:grid-cols-[1fr_2fr] text-sm">
          <div>
            <p className="font-display font-bold">NorthBridge Placements</p>
            <p className="text-muted-foreground mt-1">Paid, mentored first jobs for Canadian STEM grads without co-op.</p>
          </div>
          <div className="text-muted-foreground space-y-2" data-testid="text-citations">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em]">Sources referenced in the brief (pending verification)</p>
            <p>
              Statistics Canada, Labour Force Survey (Oct 2026) and STEM graduate retention study (July 2025); University of Waterloo
              Co-operative Education (95.9% figure as supplied); University of Toronto Professional Experience Year (PEY); NRC IRAP Youth
              Employment Program (YEP). Citations were supplied by the project brief and have not been independently verified by this demo.
              NRC IRAP YEP amounts shown are estimates of potential eligibility, not a guarantee of funding.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
