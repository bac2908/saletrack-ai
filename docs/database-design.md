# Database Design

SaleTrack AI uses PostgreSQL with Prisma ORM 7 and the `pg` driver adapter.

## Main Models

- `Sale`: sales owner information and active/inactive status.
- `Agency`: agency information linked to one sale.
- `TrackRecord`: customer tracking records linked to one agency.
- `User`: login identity, role, active state, and optional one-to-one Sale assignment.
- `Session`: hashed opaque session token, user relation, and server-enforced expiry.
- `TrackActivity`: immutable business event for creation, edits, stage transitions, and manual timeline notes.
- `OpportunityInsight`: one-to-one cached analysis for a TrackRecord, including structured recommendations, generation source/model, and input fingerprint.

`expectedRevenue` uses `Decimal(15,2)` in PostgreSQL instead of a floating-point column. The API serializes the value as a JavaScript number for the current VND reporting range.

## Relations

- One `Sale` has many `Agency` records.
- One `Agency` belongs to one `Sale`.
- One `Agency` has many `TrackRecord` records.
- One `TrackRecord` belongs to one `Agency`.
- One `User` has many `Session` records.
- One `User` can be assigned to one `Sale`; deleting that Sale clears the assignment.
- One `TrackRecord` has many `TrackActivity` events.
- One `TrackRecord` has at most one cached `OpportunityInsight`; deleting the TrackRecord cascades to that cache.
- One `User` can author many activities; deleting the User retains the event with a null actor.

Deleting a `Sale` cascades to its agencies and track records. Deleting an `Agency` cascades to its track records. These rules are enforced by PostgreSQL foreign keys rather than application-side delete loops.

Indexes cover sale status, agency area/owner, and track-record agency/status/creation time. Sale email and phone are unique when present.

User emails, Sale assignments, and session token hashes are unique. Sessions cascade when a User is deleted, and expiry is indexed for cleanup.

Activities are indexed by `(trackRecordId, createdAt)` for timeline reads. Their TrackRecord foreign key cascades, while the optional actor foreign key uses `SET NULL` to preserve audit history.

Opportunity insights store `risks` and `nextActions` as JSONB because both are bounded structured string arrays validated by the shared Zod contract. `trackRecordId` is unique, and `source` is indexed for operational reporting. The `inputHash` invalidates stale analysis without copying the full prompt context into a second table.

See `backend/prisma/schema.prisma` for the source of truth.
