# Testing and CI

SaleTrack AI uses Node.js 24's built-in test runner for fast unit tests and the real Express/PostgreSQL stack for integration coverage. No external test framework is required.

## Test layers

| Layer                   | Command                    | Coverage                                                                                                                         |
| ----------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Unit                    | `npm test`                 | Shared Zod contracts, CSV serialization and formula protection, AI fallback rules, privacy-safe identifiers                      |
| Integration             | `npm run test:integration` | Authentication, RBAC ownership, CSV exports, AI insight cache/fallback/provider contract, pipeline transitions, activity history |
| Full local quality gate | `npm run verify`           | Prettier, ESLint, TypeScript, production builds, and unit tests                                                                  |

The integration suite expects a migrated, seeded PostgreSQL database and a compiled API already listening at `API_BASE_URL` (default: `http://localhost:5000/api`). Run it locally with:

```bash
docker compose up -d postgres
npm run prisma:deploy --workspace backend
npm run prisma:seed --workspace backend
npm run build --workspace backend
npm start --workspace backend
```

In a second terminal:

```bash
npm run test:integration
```

The pipeline smoke test changes one seeded opportunity's stage, so use reproducible seed data rather than a database containing important manual test data.

## GitHub Actions

`.github/workflows/ci.yml` runs on pushes to `main`, pull requests, and manual dispatch. It:

1. installs the exact lockfile with Node.js 24;
2. audits production dependencies;
3. runs formatting, lint, type-check, builds, and unit tests;
4. starts a PostgreSQL 18 service, applies migrations, and seeds fixtures;
5. starts the compiled API and runs the complete integration suite;
6. uploads the backend log for seven days if the job fails.

CI explicitly leaves `OPENAI_API_KEY` empty. AI paths therefore remain deterministic and free of provider cost, while `smoke:insight-provider` checks the Responses API payload and Structured Output parser against a local mock server.
