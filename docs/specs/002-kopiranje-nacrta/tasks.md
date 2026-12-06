# 002 – Naloge: kopiranje načrta

Naloge iz [plan.md](plan.md), izvedene po vrsti. Po vsaki nalogi `npm run lint` in `npm test` v spremenjenem paketu.

## Zaledje

- [x] **T1** – V `plan.service.js` dodaj čisto funkcijo `planToCopyData(plan)`.
- [x] **T2** – V `plan.service.js` dodaj `copyPlan(trainerId, planId, clientId)`.
- [x] **T3** – V `plan.routes.js` dodaj `POST /api/plans/:id/copy` (201).
- [x] **T4** – Testi v `backend/tests/copyPlan.test.js`.

## Celni del

- [x] **T5** – Ustvari komponento `frontend/src/components/CopyPlanForm.vue`.
- [x] **T6** – V `PlanListView.vue` dodaj gumb »Copy«, obrazec in klic API-ja s preusmeritvijo.
- [x] **T7** – Testi v `frontend/tests/CopyPlanForm.test.js`.

## Zaključek

- [x] **T8** – Lint in testi v `backend/` in `frontend/` so zeleni; ročni preizkus v brskalniku kot trener `ana@reptrack.test`.
- [x] **T9** – Dopolni `AGENTS.md` ali skille z ugotovitvami in odpri pull request.
