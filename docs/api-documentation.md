# API Documentation

Base URL: `http://localhost:5000/api`

All responses use `{ success, message, data }`; errors use `{ success: false, message, errors? }`. Except for health and login/logout, resource endpoints require the session cookie returned by login.

## Authentication

| Method | Endpoint       | Access                                                          |
| ------ | -------------- | --------------------------------------------------------------- |
| `POST` | `/auth/login`  | Public; limited to 10 failed attempts per 15 minutes per client |
| `GET`  | `/auth/me`     | Authenticated                                                   |
| `POST` | `/auth/logout` | Public/idempotent; invalidates an existing session              |
| `GET`  | `/health`      | Public                                                          |

Login body:

```json
{
  "email": "admin@saletrack.ai",
  "password": "Demo@12345"
}
```

Browser clients must send requests with credentials enabled. The session token is intentionally unavailable to JavaScript because it is stored in an `HttpOnly` cookie.

## Role policy

| Resource      | Admin          | Manager        | Sales                                      |
| ------------- | -------------- | -------------- | ------------------------------------------ |
| Sales         | Read/write all | Read all       | Read assigned profile only                 |
| Agencies      | Read/write all | Read/write all | Read assigned agencies only                |
| Track records | Read/write all | Read/write all | Read/write records under assigned agencies |
| Dashboard     | Global totals  | Global totals  | Assigned-scope totals                      |

Unauthorized resource IDs return `404` to avoid disclosing whether another user's record exists. Role violations return `403`; missing or expired sessions return `401`.

## Resources

- `GET`, `POST /sales`; `GET`, `PUT`, `DELETE /sales/:id`
- `GET`, `POST /agencies`; `GET`, `PUT`, `DELETE /agencies/:id`
- `GET`, `POST /track-records`; `GET`, `PUT`, `DELETE /track-records/:id`
- `GET /sales/export` exports every authorized Sale matching optional `search`.
- `GET /agencies/export` exports every authorized Agency matching optional `search`.
- `GET /track-records/export` exports every authorized TrackRecord matching optional `search`, `status`, `dateFrom`, and `dateTo` filters.
- `GET /track-records/pipeline` returns authorized records grouped by stage with count and expected-revenue totals.
- `GET /track-records/:id/activities` returns the newest activity first.
- `POST /track-records/:id/activities` adds a business note with body `{ "message": "..." }`.
- `POST /track-records/:id/insight` creates or reuses an authorized opportunity insight. Body: `{ "refresh": false }`.
- `GET /dashboard/stats`

List endpoints accept `page`, `limit` (maximum 100), and `search` query parameters.

## CSV exports

Export endpoints intentionally ignore list pagination and return the complete result within the authenticated user's RBAC/ownership scope. Track-record dates use inclusive `YYYY-MM-DD` boundaries in UTC; if both are present, `dateFrom` must not be after `dateTo`.

Successful responses use `text/csv; charset=utf-8`, include a UTF-8 BOM and RFC 4180-compatible escaping, set `Content-Disposition` to a dated filename, and set `Cache-Control: no-store`. Cell values beginning with spreadsheet formula characters are prefixed with an apostrophe to prevent CSV formula injection. Browser CORS exposes `Content-Disposition` so the frontend can preserve the server filename.

## Opportunity insights

`POST /track-records/:id/insight` applies the same ownership predicate as the TrackRecord detail endpoint. A Sales account receives `404` for another owner's opportunity. Requests are limited to 12 per authenticated user per 15 minutes.

The input contains the TrackRecord, Agency/Sale context, and the 12 newest activities. The service hashes that context and reuses the persisted result while the evidence, prompt profile, provider, and model are unchanged. `{ "refresh": true }` explicitly bypasses a valid cache. Updating the opportunity or adding an activity changes the hash and regenerates the insight automatically.

The response contains `summary`, `winProbability`, `priority`, `risks`, `nextActions`, `source`, `model`, `generatedAt`, and `cached`. `source` is always explicit: `OPENAI` uses the configured Responses API model; `HEURISTIC` is the deterministic fallback used when no key is configured or the provider is temporarily unavailable.
