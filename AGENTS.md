# AGENTS.md

Instructions for coding agents working on RepTrack, a web app where personal trainers publish training plans and clients log workouts against them.

## Commands

Requirements: Node.js 22, Docker Desktop running.

| What | Backend (`cd backend`) | Frontend (`cd frontend`) |
|---|---|---|
| Install | `npm ci` | `npm ci` |
| Database (from repo root) | `docker compose up -d db` | – |
| First setup | `cp .env.example .env`, `npx prisma migrate dev`, `npx prisma db seed` | – |
| Run | `npm run dev` (http://localhost:3000) | `npm run dev` (http://localhost:5173) |
| Lint | `npm run lint` | `npm run lint` |
| Tests | `npm test` | `npm test` |
| Tests with coverage | `npm run test:coverage` | `npm run test:coverage` |
| Build | – | `npm run build` |

Test accounts (after seeding) all use the password `password123`: `ana@reptrack.test` (trainer), `marko@reptrack.test` (client), `admin@reptrack.test` (admin).

## Project structure

```
backend/
  src/app.js            Express app, registers all routes under /api
  src/routes/           *.routes.js – HTTP layer only: auth, role check, call a service
  src/services/         *.service.js – business rules and Prisma queries
  src/middleware/auth.js requireAuth, requireRole
  src/utils/httpError.js HttpError(status, message)
  prisma/               schema.prisma, migrations, seed.js
  tests/                Vitest tests (*.test.js)
frontend/
  src/views/<role>/     pages per role (client, trainer, admin)
  src/components/       reusable components
  src/router/index.js   routes with meta.roles
  src/stores/auth.js    Pinia auth store
  src/api/client.js     Axios instance (base URL from VITE_API_URL)
  tests/                Vitest + @vue/test-utils tests
mcp-server/             MCP server that lets the agent use the app through the REST API (own README)
docs/                   project documentation (Slovenian)
.github/workflows/      CI/CD pipeline (lint, build, test, deploy)
```

## Documentation – when to read it

- `docs/05-uporabniske-zgodbe.md` – user stories with acceptance criteria. Read before implementing or changing any feature.
- `docs/02-funkcionalnosti-in-obseg.md` – features F1–F14 and the MVP scope.
- `docs/03-podatkovni-model.md` – data model. Read before touching Prisma queries.
- `docs/adr/` – architectural decisions. Read before changing structure, auth or data storage. Do not go against an ADR without a new ADR.
- `docs/specs/<nnn>-<name>/` – spec, plan and tasks of features developed with an agent. Work through `tasks.md` in order and tick tasks off.

## Coding conventions

- JavaScript ES modules (`import`/`export`) on both sides, 2-space indentation, single quotes, semicolons.
- File names: backend `<area>.routes.js`, `<area>.service.js`; Vue components and views in PascalCase (`ClientsView.vue`); tests `<name>.test.js`.
- Functions and variables in camelCase, constants in UPPER_SNAKE_CASE.
- Business rules live only in the backend services (ADR 0002); routes stay thin (ADR 0003).
- Throw `new HttpError(status, message)` for expected errors; the error handler in `app.js` sends them.
- Every route comment states method, path and purpose, e.g. `// GET /api/trainer/clients – ...`.
- Code, comments and UI texts in English; documentation in `docs/` in Slovenian.
- Every new business rule or endpoint gets tests.

## Before you finish a change

Run in **both** `backend/` and `frontend/` and fix every problem:

```bash
npm run lint
npm test
```

Do not report a task as done while lint or tests fail. The same checks run in CI and block merging into `main`.

## Git workflow

- Never commit to `main`. Work on a branch (`feature/...`, `fix/...`, `docs/...`, `chore/...`) and merge through a pull request.
- Commit messages: Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `ci:`).

## Do not change without explicit confirmation from the user

- `backend/prisma/schema.prisma` and `backend/prisma/migrations/` (database schema)
- `.github/workflows/` (CI/CD pipeline)
- `.env`, `.env.example`, `docker-compose.yml` (environment configuration)
- `backend/Dockerfile` (production image)
- `.claude/settings.json`, `.mcp.json` (agent security and MCP setup)

## Security restrictions (`.claude/settings.json`)

- **Denied reads:** `.env` files, `*.pem` and `*.key` files.
- **Denied commands:** `rm -rf`, `git push --force` / `-f`, `git reset --hard`, `prisma migrate reset`, `docker compose down -v`.
- **Ask first:** editing the protected files above, `git push`.
- **Allowed without asking:** `npm run lint`, `npm test`, `npm run test:coverage`, `npm run build`.

## Hooks

After every file edit, `.claude/hooks/lint-changed.mjs` runs `eslint --fix` on the changed `.js`/`.vue` file in `backend/` or `frontend/`. Remaining lint errors are reported back to the agent and must be fixed.

## Skills (`.claude/skills/`)

- `add-api-endpoint` – adding a new backend REST endpoint (route, service, tests).
- `write-tests` – writing backend and frontend tests by the project conventions.
- `add-vue-component` – adding a frontend page or component (API calls in views, props/events in components, global styles).

After a UI change, also check the page in the browser: lint and tests do not catch layout problems.

## MCP (`.mcp.json`)

- `postgres` – read-only SQL access to the local development database. Needs the `DATABASE_URL` environment variable (same value as in `backend/.env`) set in the shell before starting the agent, and a one-time approval of the project MCP server by the user. Use it to inspect data, never to change it.
- Table and column names are camelCase and must be quoted in SQL, e.g. `SELECT "firstName" FROM "User"`. Dates in `WorkoutLog."performedOn"` are calendar dates (UTC midnight).
- `reptrack` – the app itself through its REST API (`mcp-server/`): tools `list_clients`, `list_exercises`, `create_draft_plan`, `publish_plan`, resource `reptrack://data-model`. Needs `npm ci` in `mcp-server/`, a running backend and the agent account credentials in `REPTRACK_EMAIL` / `REPTRACK_PASSWORD` (see `mcp-server/README.md`). Publish a plan only when the user asked for it.
- When the backend API changes, update the matching tool and `mcp-server/resources/data-model.md`.
