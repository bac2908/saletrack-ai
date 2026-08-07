# Architecture

```mermaid
flowchart LR
  UI[React 19 UI] --> Client[Typed API services]
  Contracts[Shared Zod contracts] --> UI
  Contracts --> API[Express 5 API]
  Client --> API
  API --> Validation[Request and environment validation]
  API --> Services[Domain services]
  Services --> Prisma[Prisma 7 Client]
  Prisma --> PostgreSQL[(PostgreSQL 18)]
```

## Workspace Boundaries

- `frontend`: presentation, routing, client-side state, and API calls.
- `backend`: HTTP routes, validation adapters, controllers, domain services, and database access.
- `packages/contracts`: framework-independent Zod schemas and TypeScript API types shared by both applications.

The API converts PostgreSQL `Decimal` values to JSON numbers at its boundary. Referential integrity and cascade behavior remain in the database schema, while the service layer owns domain existence checks and response composition.
