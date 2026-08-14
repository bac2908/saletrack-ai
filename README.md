# SaleTrack AI

[![CI](https://github.com/bac2908/saletrack-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/bac2908/saletrack-ai/actions/workflows/ci.yml)

SaleTrack AI is a demo sales-management application implementing the flow:

Sale → Agency → TrackRecord → Dashboard

This repository contains a TypeScript monorepo with a React frontend, an Express API, shared Zod contracts, and a PostgreSQL database accessed through Prisma ORM.

## Core Workflow

Sale → Agency → TrackRecord → Dashboard

## Data Relationships

- One Sale can manage many Agencies.
- One Agency can have many Track Records.
- Agency is linked to Sale by saleId.
- TrackRecord is linked to Agency by agencyId.
- A User can optionally be linked to one Sale profile for ownership-based data access.
- Authentication sessions are stored server-side and expire automatically.

---

## Tech stack

- Frontend: React 19, React Router 8, TypeScript, Vite, Tailwind CSS
- Backend: Node.js 24, Express 5, TypeScript, Zod 4
- AI: OpenAI Responses API with Structured Outputs, persisted cache, rate limiting, and deterministic fallback
- Security: database-backed sessions, `HttpOnly` cookies, scrypt password hashing, RBAC, Helmet, and login rate limiting
- Contracts: shared Zod schemas and API types in `packages/contracts`
- Database: PostgreSQL 18, Prisma ORM 7, `pg` driver adapter

---

## Quickstart (development)

### Docker (easiest)

Docker Compose runs the React frontend, Express API, and PostgreSQL database together. On the first start, committed migrations are applied and demo data is loaded only when the database is empty.

```bash
docker compose up --build -d
```

Open http://localhost:8080 and sign in with `admin@saletrack.ai` / `Demo@12345`.

Useful commands:

```bash
# Follow application logs
docker compose logs -f backend frontend

# Stop the application while keeping database data
docker compose down

# Rebuild after source changes
docker compose up --build -d
```

AI insights use the local deterministic fallback by default. To enable OpenAI insights, set `OPENAI_API_KEY` in the shell before running Compose. The Docker setup is intended for local/demo use over HTTP; deploy behind HTTPS and use production cookie settings for a public environment.

To completely reset the local demo database, run `docker compose down -v`. This permanently removes the Compose database volume and all data stored in it.

### Run from Node.js

Prerequisites: Node.js 24 LTS, npm 11, and PostgreSQL. Docker Compose is the quickest local database option. The expected Node versions are declared in `.nvmrc` and `package.json`.

1. Install dependencies (root):

```bash
npm install
```

2. Create the backend environment file:

```bash
cp backend/.env.example backend/.env
```

On PowerShell, use `Copy-Item backend/.env.example backend/.env` instead.

`OPENAI_API_KEY` is optional. Without it, the AI Insight screen remains demoable through an explicitly labeled local heuristic. With a key, the backend uses the configurable `OPENAI_MODEL` (`gpt-5.6-terra` by default); never expose this key through Vite or frontend environment variables.

3. Start PostgreSQL, apply the committed migrations, and seed demo data:

```bash
docker compose up -d postgres
npm run prisma:deploy --workspace backend
npm run prisma:seed --workspace backend
```

4. Run both frontend and backend in development:

```bash
npm run dev
```

- Frontend: http://127.0.0.1:5173
- Backend API base: http://localhost:5000/api

The PostgreSQL Compose volume is persistent, so subsequent development sessions only require `docker compose up -d postgres` and `npm run dev`.

### Demo accounts

All seeded accounts use password `Demo@12345`:

| Role    | Email                  | Access                                            |
| ------- | ---------------------- | ------------------------------------------------- |
| Admin   | `admin@saletrack.ai`   | Full access, including Sale management            |
| Manager | `manager@saletrack.ai` | Read all data; manage agencies and track records  |
| Sales   | `sales@saletrack.ai`   | Read assigned Sale data; manage its track records |

The demo password is seed data only and must be replaced before a real deployment.

---

## Build & Production (basic)

Build all workspaces in dependency order:

```bash
npm run build
```

Run the compiled API after setting production environment variables and applying migrations:

```bash
npm run prisma:deploy --workspace backend
npm start --workspace backend
```

Adjust hosting for frontend preview as needed (Vite preview or static server).

---

## Project scripts

- `npm run dev` (root): run frontend & backend concurrently for development.
- `npm run check` (root): run formatting checks, ESLint, TypeScript checks, and production builds.
- `npm test` (root): build the test targets and run deterministic unit tests with Node.js 24.
- `npm run test:integration` (root): run the authenticated API smoke suite against a migrated, seeded database and running backend.
- `npm run verify` (root): run the complete local static-quality gate and unit tests.
- `npm run typecheck` (root): type-check both workspaces without emitting files.
- `npm run lint` (root): lint backend and frontend TypeScript sources.
- `npm run format` (root): format supported project files with Prettier.
- `npm run build` (root): build both workspaces for production.
- `npm run prisma:deploy --workspace backend`: apply committed PostgreSQL migrations.
- `npm run smoke:export --workspace backend`: verify authenticated, RBAC-scoped CSV exports against a running API.
- `npm run smoke:insight --workspace backend`: verify insight RBAC, caching, invalidation, refresh, and fallback against a running API.
- `npm run smoke:insight-provider --workspace backend`: verify the OpenAI request and Structured Output parser against a local mock server.
- `cd backend && npm run dev`: run the TypeScript Express server with `tsx watch`.
- `cd frontend && npm run dev`: run Vite dev server.
- `cd backend && npm run prisma:seed`: populate demo Vietnamese data.

---

## Screenshots

The canonical portfolio set is being refreshed from the current authenticated build:

- `dashboard.png`
- `pipeline.png`
- `ai-insight.png`
- `activity-history.png`
- `export-modal.png`
- `sales-scope.png`

Use the exact capture states, privacy checklist, viewport, and filenames in [`screenshots/README.md`](screenshots/README.md). Existing QA images in that directory predate the authentication/pipeline/AI modernization and should not be used as the final portfolio gallery.

---

## Portfolio & reviewer material

- [`docs/portfolio.md`](docs/portfolio.md): copy-ready English/Vietnamese CV bullets, repository description, interview pitch, trade-offs, and limitations.
- [`docs/demo-script.md`](docs/demo-script.md): 60–90 second video flow and a 3–5 minute technical walkthrough.
- [`docs/testing.md`](docs/testing.md): unit/integration strategy and the PostgreSQL-backed CI quality gate.
- [`AI_USAGE.md`](AI_USAGE.md): transparent record of AI-assisted development, validation, mistakes, and safeguards.

---

## What I implemented (summary)

- Data models: `Sale`, `Agency`, `TrackRecord`, `User`, `Session`, `TrackActivity`, and `OpportunityInsight` with indexed relations and lifecycle rules.
- Seed: Vietnamese demo data (Sales, Agencies, TrackRecords) for pagination and dashboard metrics.
- Backend: Express 5 REST API with CRUD, case-insensitive search, validated pagination, centralized errors, CORS allowlist, and graceful shutdown.
- Authentication: database-backed sessions with hashed tokens, secure cookie attributes, scrypt password hashing, login throttling, and logout invalidation.
- Authorization: server-side `ADMIN` / `MANAGER` / `SALES` policies plus ownership filtering that prevents a Sales account from accessing another Sale's resources.
- Database: PostgreSQL schema with decimal money values, indexes, foreign-key cascades, Prisma migrations, and reproducible seed data.
- Contracts: shared Zod request schemas and response types consumed by both frontend and backend.
- Frontend: React pages for Dashboard, Sales, Agencies, Track Records; components, hooks, and services connecting to the API.
- Pipeline: five-stage Kanban with drag-and-drop and accessible status controls, scoped totals, and automatic dashboard refresh.
- Activity history: attributed audit events for creation, edits, and stage changes plus timestamped business notes.
- CSV reporting: full authorized exports for Sales, Agencies, and Track Records with search/status/date filters, Excel-compatible UTF-8 output, and spreadsheet-formula protection.
- Opportunity insights: on-demand OpenAI analysis with structured win probability, priority, risks, and next actions; PostgreSQL cache invalidation, per-user throttling, privacy-safe identifiers, and a transparent local fallback keep the feature reliable and demoable.
- Quality engineering: Node.js unit tests plus PostgreSQL-backed API integration tests run automatically in GitHub Actions on pushes and pull requests.
- UX: Vietnamese localization of user-facing text (keeping technical terms where appropriate) and a working "Tìm nhanh" (Dashboard quick-search) that queries the API and deep-links to list pages with `?search=`.

---

## Not implemented / Future work

- Production observability, secrets management, and deployment automation

See [`docs/testing.md`](docs/testing.md) for the test strategy, local commands, and CI design.

---

## How AI was used

AI was used for repository analysis, implementation assistance, test design, and documentation. Outputs were constrained by shared schemas and checked through static analysis, builds, unit tests, PostgreSQL integration tests, and review against the current source. See [`AI_USAGE.md`](AI_USAGE.md) for scope, representative instructions, concrete mistakes, and safeguards.

---

## Reviewer checklist

- Start with the seeded Admin account and follow the short flow in [`docs/demo-script.md`](docs/demo-script.md).
- Compare Admin and Sales accounts to verify ownership-scoped totals, lists, exports, and insights.
- Run `npm run verify` for static checks/builds/unit tests; use [`docs/testing.md`](docs/testing.md) for the PostgreSQL integration setup.
- Review [`docs/architecture.md`](docs/architecture.md) and [`docs/ai-insights.md`](docs/ai-insights.md) for security boundaries and AI reliability choices.
