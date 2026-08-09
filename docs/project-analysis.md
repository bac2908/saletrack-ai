# Project Analysis

SaleTrackAI is structured as a full-stack TypeScript application.

## Frontend

- React 19
- React Router 8
- TypeScript
- Vite
- Tailwind CSS

## Backend

- Node.js 24 LTS
- Express 5
- TypeScript
- Prisma 7 with the PostgreSQL driver adapter
- Zod 4 environment and request validation
- OpenAI JavaScript SDK using the Responses API and Structured Outputs

## Shared Contracts

- `packages/contracts` is the source of truth for request schemas, statuses, pagination, and API response types.
- Frontend services and backend validators consume the same package to reduce contract drift.

## Database

- PostgreSQL 18
- Decimal monetary values
- Indexed foreign keys and pipeline status fields
- Database-level cascade deletes

## Portfolio Features

- Session authentication with role-based and ownership-based authorization
- Five-stage opportunity pipeline with attributed activity history
- Scoped Dashboard metrics and reusable search flows
- Secure CSV reporting for Sales, Agencies, and Track Records
- On-demand opportunity insights with RBAC, persisted caching, cost controls, provider transparency, and offline fallback
