---
name: write-tests
description: Use when writing or updating automated tests in RepTrack – backend unit tests for services, API endpoint tests with supertest, or frontend tests for components and stores. Describes where tests go, how to mock the database and the naming conventions.
---

# Write tests

Both packages use **Vitest**. Tests run in CI (`test` job) and must pass before merging.

## Where and how

| Package | Folder | File name | Run |
|---|---|---|---|
| backend | `backend/tests/` | `<area>.test.js` | `npm test` / `npm run test:coverage` |
| frontend | `frontend/tests/` | `<Component or module>.test.js` | `npm test` / `npm run test:coverage` |

- One `describe` per function or component; the test name says the expected behaviour in plain English, with the user story when it belongs to one: `it('is at most 100 % ... (US-08)')`.
- Test the acceptance criteria of the user story, including the edge cases (empty data, limits, wrong role).
- Tests must not need a running database or backend.

## Backend: services without a database

Mock `src/db.js` **before** importing the service, then import it dynamically:

```js
import { describe, it, expect, vi, beforeEach } from 'vitest';

const findMany = vi.fn();
vi.mock('../src/db.js', () => ({ default: { user: { findMany } } }));
const { someFunction } = await import('../src/services/some.service.js');

beforeEach(() => findMany.mockReset());
```

Prefer testing the exported pure functions (calculations, validation); mock Prisma only where the query result matters.

- Never depend on the real current date: pass a fixed date (e.g. `new Date('2026-12-06T00:00:00Z')`) to functions that take `today`.
- Test limits on both sides (e.g. exactly 7 days and 8 days) and the "no data" case (`null`).
- Check the `where` of a mocked query (`findMany.mock.calls[0][0].where`) to prove that users see only their own data.

## Backend: API endpoints

Use supertest on the Express app (no server is started) and sign tokens with the test secret (`JWT_SECRET=test-secret` is set in `vitest.config.js`):

```js
import request from 'supertest';
import jwt from 'jsonwebtoken';

vi.mock('../src/db.js', () => ({ default: {} }));
const { default: app } = await import('../src/app.js');
const tokenFor = (role) => jwt.sign({ sub: 1, role }, process.env.JWT_SECRET);

it('rejects another role with 403', async () => {
  const res = await request(app).get('/api/...').set('Authorization', `Bearer ${tokenFor('Client')}`);
  expect(res.status).toBe(403);
});
```

Every new protected endpoint gets at least a 401 (no token) and a 403 (wrong role) test.

## Frontend: components and stores

- Environment is `jsdom` (set in `vite.config.js`).
- Components: `mount(Component, { props })` from `@vue/test-utils`, then check `wrapper.text()` and elements with `wrapper.find(...)`. For components with `RouterLink`, pass `global: { stubs: { RouterLink: true } }`.
- Stores: `setActivePinia(createPinia())` in `beforeEach`, and `localStorage.clear()`.
- Keep API calls out of presentational components so they can be tested with props only.

## Finish

Run `npm run lint` and `npm test` in the package you changed. Coverage report: `npm run test:coverage` (written to `coverage/`, ignored by git).
