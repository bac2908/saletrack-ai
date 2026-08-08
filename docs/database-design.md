# Database Design

SaleTrack AI uses PostgreSQL with Prisma ORM 7 and the `pg` driver adapter.

## Main Models

- `Sale`: sales owner information and active/inactive status.
- `Agency`: agency information linked to one sale.
- `TrackRecord`: customer tracking records linked to one agency.
- `User`: login identity, role, active state, and optional one-to-one Sale assignment.
- `Session`: hashed opaque session token, user relation, and server-enforced expiry.

`expectedRevenue` uses `Decimal(15,2)` in PostgreSQL instead of a floating-point column. The API serializes the value as a JavaScript number for the current VND reporting range.

## Relations

- One `Sale` has many `Agency` records.
- One `Agency` belongs to one `Sale`.
- One `Agency` has many `TrackRecord` records.
- One `TrackRecord` belongs to one `Agency`.
- One `User` has many `Session` records.
- One `User` can be assigned to one `Sale`; deleting that Sale clears the assignment.

Deleting a `Sale` cascades to its agencies and track records. Deleting an `Agency` cascades to its track records. These rules are enforced by PostgreSQL foreign keys rather than application-side delete loops.

Indexes cover sale status, agency area/owner, and track-record agency/status/creation time. Sale email and phone are unique when present.

User emails, Sale assignments, and session token hashes are unique. Sessions cascade when a User is deleted, and expiry is indexed for cleanup.

See `backend/prisma/schema.prisma` for the source of truth.
