# NorthBridge Placements

A shared live-demo platform connecting non-co-op Canadian STEM graduates with paid, mentored 8–12 month startup placements.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/northbridge/` — React graduate marketplace, employer portal, and impact dashboard.
- `artifacts/api-server/src/routes/northbridge.ts` — placement, application, cohort, and impact endpoints.
- `artifacts/api-server/src/lib/seed.ts` — initial demo fixtures; fills empty tables without replacing presenter-entered data.
- `lib/db/src/schema/northbridge.ts` — PostgreSQL tables.
- `lib/api-spec/openapi.yaml` — API contract; rerun codegen after changes.

## Architecture decisions

- This is a public, shared presentation demo, not a multi-tenant recruiting service. Role switching is not authentication. Do not collect real applicant information until authentication and authorization exist.
- The pre-filled graduate is fictional. Employer and graduate actions share the same saved dataset to support a seamless live presentation.
- The 78% conversion figure is a target and 91% retention is a benchmark, not measured pilot outcomes. Evaluation comparisons are illustrative; supplied external statistics need source verification before public policy use.
- The funding estimator assumes 50% of prorated salary, capped at $30,000, for illustration only. Actual NRC IRAP YEP eligibility and award terms require verification.
- Hiring decisions are due by month 10 or before placement end for shorter placements; no promise of a permanent job is made.

## Product

Students and older business users are both target audiences. Graduates filter placements and apply with a portfolio URL. Employers publish placements with three mandatory guardrails, estimate co-funding, and record conversion decisions. Program teams compare supplied retention baselines and illustrative pilot evaluation outcomes.

## User preferences

The visual direction is minimal and Apple-inspired: familiar system typography, clear language, generous space, high-contrast text, restrained blue accents, and readable controls for both student and older business audiences.

## Gotchas

- All demo actions persist in PostgreSQL and are shared across browsers.
- Initial seed data runs only when each domain table is empty. No schema DDL runs at application startup.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
