# SaleTrack AI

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

---

## Tech stack

- Frontend: React 19, React Router 8, TypeScript, Vite, Tailwind CSS
- Backend: Node.js 24, Express 5, TypeScript, Zod 4
- Contracts: shared Zod schemas and API types in `packages/contracts`
- Database: PostgreSQL 18, Prisma ORM 7, `pg` driver adapter

---

## Quickstart (development)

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
- `npm run typecheck` (root): type-check both workspaces without emitting files.
- `npm run lint` (root): lint backend and frontend TypeScript sources.
- `npm run format` (root): format supported project files with Prettier.
- `npm run build` (root): build both workspaces for production.
- `npm run prisma:deploy --workspace backend`: apply committed PostgreSQL migrations.
- `cd backend && npm run dev`: run the TypeScript Express server with `tsx watch`.
- `cd frontend && npm run dev`: run Vite dev server.
- `cd backend && npm run prisma:seed`: populate demo Vietnamese data.

---

## Screenshots

The `screenshots/` folder should contain these images for submission:

- `dashboard.png`
- `sales-page.png`
- `agencies-page.png`
- `track-records-page.png`

I provide a small Playwright script in `AI_USAGE.md` to automate screenshot capture. If you need to regenerate screenshots locally, follow the instructions in `AI_USAGE.md` and ensure the dev servers are running.

---

## What I implemented (summary)

- Data models: `Sale`, `Agency`, `TrackRecord` (Prisma schema).
- Seed: Vietnamese demo data (Sales, Agencies, TrackRecords) for pagination and dashboard metrics.
- Backend: Express 5 REST API with CRUD, case-insensitive search, validated pagination, centralized errors, CORS allowlist, and graceful shutdown.
- Database: PostgreSQL schema with decimal money values, indexes, foreign-key cascades, Prisma migrations, and reproducible seed data.
- Contracts: shared Zod request schemas and response types consumed by both frontend and backend.
- Frontend: React pages for Dashboard, Sales, Agencies, Track Records; components, hooks, and services connecting to the API.
- UX: Vietnamese localization of user-facing text (keeping technical terms where appropriate) and a working "Tìm nhanh" (Dashboard quick-search) that queries the API and deep-links to list pages with `?search=`.

---

## Not implemented / Future work

- Authentication / authorization (login, roles)
- Automated tests and a CI workflow
- Production observability, secrets management, and deployment automation

---

## How AI was used

I used a coding assistant to accelerate schema design, generate code snippets (API scaffolding, React components), plan UI localization, and prepare documentation. See `AI_USAGE.md` for a full record of prompts used, what the AI helped with, and any manual fixes applied.

---

## Contact / notes

If you need me to (A) commit and open a PR with documentation changes, (B) run screenshot capture on this environment (requires running servers + Playwright), or (C) add automated tests and CI — tell me which and I will proceed.

---

## Candidate notes for reviewers

This submission implements the requested CRUD and Dashboard flows and includes UI localization and a working quick-search. The candidate should be prepared to explain the requirement analysis, data-model decisions, how AI was used (prompts and scope), bugs encountered and how they were fixed, and proposed improvements if more time is available. Full details and prompt history are recorded in `AI_USAGE.md`.
