# NorthBridge Placements

NorthBridge Placements is a shared live-demo platform that connects non-co-op Canadian STEM graduates with paid, mentored 8–12 month startup placements.

The application provides three views:

- **Graduate marketplace** — browse placements and submit applications with a portfolio URL.
- **Employer portal** — publish placements, estimate co-funding, and record hiring decisions.
- **Impact dashboard** — compare cohort baselines and illustrative evaluation metrics.

**Standalone development:** Run the React frontend and Express API from a Git clone with Node.js, pnpm and PostgreSQL. Replit is not required.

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

## Local prerequisites

- Node.js 24 (see `.nvmrc` / `.node-version`)
- pnpm 10.32.1: install it with `npm install -g pnpm@10.32.1`
- Git

The project is a normal pnpm workspace configured for Windows, macOS and Linux. No hosted IDE account is required. GitHub repository access is required to clone a private repository.

## Quick start

You also need PostgreSQL 16 (Docker Desktop / Docker Compose is the easiest local option), or an existing development database.

```sh
git clone https://github.com/jessiecortes/north-bridge-platform.git
cd north-bridge-platform
pnpm install --frozen-lockfile
```

Copy [`.env.example`](.env.example) to `.env` using your editor or file manager. The example credentials are for a local disposable database only. To start that database and initialize its schema:

```sh
docker compose up -d --wait
pnpm db:push
pnpm dev
```

If you use an existing development PostgreSQL server, set `DATABASE_URL` in `.env` and skip Docker. Never point `db:push` at production or a shared database without reviewing schema changes.

Open http://localhost:5173. The web app proxies `/api` to the API on http://localhost:5000; the API seeds demo fixtures when tables are empty. Edit the React or API source to see changes during development. Keep `.env` private.

## Local services and configuration

| Service | Default local address |
| --- | --- |
| Web app | http://localhost:5173 |
| API | http://localhost:5000/api/healthz |
| PostgreSQL | 127.0.0.1:5432 |
| Optional design sandbox | http://localhost:5174 |

Set `DATABASE_URL` in the root `.env` to your development database. `WEB_PORT`, `API_PORT`, `API_HOST`, `BASE_PATH` and `MOCKUP_PORT` can be adjusted in the same file. The web app proxies same-origin `/api` requests to Express; no Replit service credentials are needed.

## Development commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the web app and API together |
| `pnpm dev:web` / `pnpm dev:api` | Run each service separately |
| `pnpm typecheck` | Check TypeScript across workspaces |
| `pnpm build` | Type-check and build every workspace |
| `pnpm build:web` | Build only the web app |
| `pnpm start:api` | Run the built API |
| `pnpm preview` | Preview the built web app (API must be running) |
| `pnpm dev:mockups` | Open the optional design sandbox on port 5174 |
| `pnpm codegen` | Regenerate clients and schemas from OpenAPI |
| `pnpm db:push` | Apply schema to the local development database |

## Build and preview

```sh
pnpm build
pnpm start:api
```

Keep the database and API running. In a separate terminal from the repository root:

```sh
pnpm preview
```

Open http://localhost:5173. Visit http://localhost:5000/api/healthz to check the API.

The web build is `artifacts/northbridge/dist/public/`; the API build is `artifacts/api-server/dist/index.mjs`. To deploy elsewhere, supply a PostgreSQL URL, run the API, set the API bind host as required, serve the web bundle with SPA fallback, and route same-origin `/api/*` requests to the API. This demo has no authentication; use only fictional data and restrict public access until appropriate controls are implemented.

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

## Design considerations

Keep the graduate and employer interfaces accessible to different age groups: familiar system typography, restrained blue accents, generous space, high contrast and clear language. Preserve the mandatory placement guardrails: named mentor, defined project, and minimum compensation.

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
pnpm db:push
```

The API seed routine only fills empty domain tables. It does not run schema DDL at application startup.

To stop the local database without removing saved development data, run `docker compose down`.

## Troubleshooting

- If the frontend cannot load placements, check that the API and PostgreSQL are running, `DATABASE_URL` points to the correct development database, and `pnpm db:push` has been run.
- If a port is occupied, adjust the corresponding port in `.env` or stop the other process. When changing the database port, also update its mapping in `compose.yaml` and the connection URL.
- If installation fails, verify Node.js 24 and pnpm 10.32.1 and rerun `pnpm install --frozen-lockfile`.

## Verification and contributions

The portability cleanup passed a local Linux frozen-lockfile install, full TypeScript checks and build, database schema initialization, and HTTP smoke checks of the development server, built API and web proxy. Four seeded demo placements were returned from the isolated test database; this is fixture data, not a measured placement outcome.

The [CI workflow](.github/workflows/ci.yml) runs install/build checks on Linux, Windows and macOS, and a separate Linux smoke check using PostgreSQL 16. See [Actions](https://github.com/jessiecortes/north-bridge-platform/actions) for current results.

For contributions, create a branch, make changes in the relevant workspace, run `pnpm build`, and open a pull request describing the change and test results. Regenerate API clients with `pnpm codegen` when changing the OpenAPI contract. Use only fictional demonstration data.
