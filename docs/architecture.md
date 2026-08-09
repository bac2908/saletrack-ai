# Architecture

```mermaid
flowchart LR
  UI[React 19 UI] --> AuthUI[Auth provider and route guards]
  AuthUI --> Client[Credentialed API services]
  Contracts[Shared Zod contracts] --> UI
  Contracts --> API[Express 5 API]
  Client --> API
  API --> Security[Helmet, rate limit, session auth and RBAC]
  Security --> Validation[Request and environment validation]
  Validation --> Export[Scoped CSV reporting]
  API --> Services[Domain services]
  Services --> Audit[Pipeline transitions and activity audit]
  Services --> Prisma[Prisma 7 Client]
  Audit --> Prisma
  Prisma --> PostgreSQL[(PostgreSQL 18)]
```

## Workspace Boundaries

- `frontend`: presentation, routing, client-side state, and API calls.
- `backend`: HTTP routes, validation adapters, controllers, domain services, and database access.
- `packages/contracts`: framework-independent Zod schemas and TypeScript API types shared by both applications.

The API converts PostgreSQL `Decimal` values to JSON numbers at its boundary. Referential integrity and cascade behavior remain in the database schema, while the service layer owns domain existence checks and response composition.

## Authentication and Authorization

The browser receives an opaque session token in an `HttpOnly`, `SameSite=Strict` cookie. Only a SHA-256 hash of that token is stored in PostgreSQL. Passwords use Node.js `scrypt` with a unique random salt and memory-hard parameters. Production cookies also use `Secure` and the `__Host-` prefix.

Authorization is enforced twice: route middleware controls role-level actions, while service queries apply ownership filters. A `SALES` user therefore cannot bypass the UI and request another salesperson's Sale, Agency, TrackRecord, or dashboard totals directly.

## Pipeline and Activity History

The pipeline endpoint groups every authorized TrackRecord into the five domain stages. Stage changes use the normal update endpoint, so table edits, the Kanban dropdown, and drag-and-drop all follow the same validation and authorization path.

TrackRecord mutations and their audit event are written in one PostgreSQL transaction. `TrackActivity` stores event type, optional status transition, actor, message, and timestamp. Deleting a TrackRecord cascades to its history; deleting a User preserves the business history and clears only the actor relation.

## Reporting exports

CSV routes reuse the same service-level ownership predicates as the paginated screens, but do not paginate the authorized result. Shared contracts validate search, status, and date-range filters before queries reach Prisma. The serializer emits Excel-compatible UTF-8 files, applies RFC 4180 quoting, neutralizes spreadsheet formulas, and prevents caching of exported business data.
