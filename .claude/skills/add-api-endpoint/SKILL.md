---
name: add-api-endpoint
description: Use when adding a new REST endpoint to the RepTrack backend (Express + Prisma), or a new action to an existing route file. Covers the route, the service with the business rule, role checks, error handling, registration in app.js and the tests.
---

# Add an API endpoint

The backend is layered (ADR 0003): **route → service → Prisma**. Business rules are only in services (ADR 0002).

## Steps

1. **Read the user story** in `docs/05-uporabniske-zgodbe.md` (and the spec in `docs/specs/` if there is one). Note which role may call the endpoint and the acceptance criteria.

2. **Service** – in `backend/src/services/<area>.service.js` (create the file if the area is new):
   - Export an `async` function that takes the logged-in user's id first, e.g. `listInactiveClients(trainerId)`.
   - Put calculations that do not need the database into separate exported **pure functions** so they can be unit tested without a database.
   - Query with `prisma` from `../db.js`. Always filter by the logged-in user (e.g. `trainerId`, `clientId`) so users see only their own data.
   - Throw `new HttpError(status, message)` from `../utils/httpError.js` for expected errors: 400 invalid input, 403 not yours, 404 not found, 409 wrong state.
   - Return plain objects; convert Prisma decimals with `Number()` and dates to `YYYY-MM-DD` with `.toISOString().slice(0, 10)` where the frontend shows dates.
   - Functions that depend on the current date take `today` as a parameter (default `today()` from `adherence.service.js`), so tests can pass a fixed date.
   - When sorting values that can be `null`, handle `null` explicitly in the comparator (a comparator must never return `NaN`).
   - For "latest/most per user" values use one `groupBy` query instead of a query per user.

3. **Route** – in `backend/src/routes/<area>.routes.js`:
   ```js
   // GET /api/<area>/<path> – what it returns and for whom
   router.get('/<path>', async (req, res) => {
     res.json(await serviceFunction(req.user.id));
   });
   ```
   - Protect it with `requireAuth, requireRole('<Role>')` (on the router with `router.use(...)` or on the single route).
   - No business logic in the route; Express 5 forwards thrown errors to the handler in `app.js`.
   - Use `res.status(201)` for created resources.

4. **Register** a new route file in `backend/src/app.js`: `app.use('/api/<area>', <area>Routes);` before the 404 handler.

5. **Tests** – follow the `write-tests` skill:
   - unit tests for the pure functions of the service,
   - a supertest API test for the role checks: 401 without a token and 403 for another role.

6. **Frontend** (if the story needs it): call the endpoint with `api.get('/<area>/<path>')` from `frontend/src/api/client.js` and show errors with `errorMessage(err)`.

7. **Check**: in `backend/` (and `frontend/` if changed) run `npm run lint` and `npm test`; both must pass.

## Checklist

- [ ] Service function filters by the logged-in user
- [ ] Route has a `// METHOD /api/... – ...` comment and the role check
- [ ] Route file registered in `app.js`
- [ ] Tests for the logic and for 401/403
- [ ] `npm run lint` and `npm test` pass
