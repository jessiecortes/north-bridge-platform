# NorthBridge Placements

NorthBridge Placements is a shared live-demo platform that connects non-co-op Canadian STEM graduates with paid, mentored 8–12 month startup placements.

The application provides three views:

- **Graduate marketplace** — browse placements and submit applications with a portfolio URL.
- **Employer portal** — publish placements, estimate co-funding, and record hiring decisions.
- **Impact dashboard** — compare cohort baselines and illustrative evaluation metrics.

## Technology stack

- pnpm workspaces
- Node.js 24
- React 19 and Vite
- Wouter for client-side routing
- TanStack React Query
- Express 5
- PostgreSQL and Drizzle ORM
- Zod and drizzle-zod
- OpenAPI, Orval, and generated API clients
- TypeScript 5.9
- esbuild

## Prerequisites

- Node.js 24
- pnpm
- PostgreSQL

## Environment

Create or configure the following environment variable:

```bash
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>
```

PostgreSQL is required by the API and database workspace. Seed data is inserted only when a domain table is empty; it does not overwrite presenter-entered data.

## Installation

```bash
pnpm install
```

The workspace is configured to require pnpm rather than npm or Yarn.

## Running locally

Start the API server:

```bash
pnpm --filter @workspace/api-server run dev
```

Start the NorthBridge web application in another terminal:

```bash
pnpm --filter @workspace/northbridge run dev
```

The API listens on port 5000. The Vite development server serves the frontend and proxies API requests to the API server.

## Development commands

Run type checking across the workspace:

```bash
pnpm run typecheck
```

Run the workspace build:

```bash
pnpm run build
```

Regenerate API hooks and Zod types after changing the OpenAPI specification:

```bash
pnpm --filter @workspace/api-spec run codegen
```

Push database schema changes to the development database:

```bash
pnpm --filter @workspace/db run push
```

## Project structure

```text
artifacts/northbridge/       React graduate, employer, and impact views
artifacts/api-server/        Express API server
lib/api-spec/                OpenAPI specification and Orval configuration
lib/api-client-react/        Generated React API client
lib/api-zod/                 Generated Zod schemas
lib/db/                      Drizzle configuration and PostgreSQL schema
scripts/                     Workspace maintenance scripts
```

Key source locations:

- `artifacts/northbridge/src/App.tsx` — application routes
- `artifacts/northbridge/src/pages/graduate.tsx` — graduate marketplace
- `artifacts/northbridge/src/pages/employer.tsx` — employer portal
- `artifacts/northbridge/src/pages/impact.tsx` — impact dashboard
- `artifacts/api-server/src/routes/northbridge.ts` — placement, application, cohort, and impact endpoints
- `artifacts/api-server/src/lib/seed.ts` — initial demo fixtures
- `lib/db/src/schema/northbridge.ts` — PostgreSQL tables
- `lib/api-spec/openapi.yaml` — API contract

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Graduate placement marketplace |
| `/employer` | Employer placement and hiring tools |
| `/impact` | Program impact and evaluation dashboard |

## Demo behavior

This is a public, shared presentation demo rather than a multi-tenant recruiting service:

- Role switching is for demonstration only and is not authentication.
- Graduate and employer actions share the same persisted PostgreSQL dataset.
- All demo actions are visible across browser sessions.
- Do not collect real applicant information until authentication and authorization are implemented.
- The pre-filled graduate profile is fictional.

The 78% conversion figure is a target, 91% retention is a benchmark, and evaluation comparisons are illustrative. External statistics require source verification before use in public policy material.

The funding estimator assumes 50% of a prorated salary, capped at $30,000, for illustration only. Actual NRC IRAP YEP eligibility and award terms must be verified.

Hiring decisions are due by month 10 or before placement end for placements shorter than 10 months. The program does not promise a permanent job.

## Data initialization

Database setup is managed through Drizzle. Existing development tables can be updated with:

```bash
pnpm --filter @workspace/db run push
```

The API seed routine only fills empty domain tables. It does not run schema DDL at application startup.
