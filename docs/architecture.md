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
  API --> Services[Domain services]
  Services --> Prisma[Prisma 7 Client]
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
