# 001 – Naloge: opozorilo o neaktivni stranki

Naloge iz [plan.md](plan.md), izvedene po vrsti. Po vsaki nalogi `npm run lint` in `npm test` v spremenjenem paketu.

## Zaledje

- [x] **T1** – V `adherence.service.js` izvozi funkcijo `today()`.
- [x] **T2** – Ustvari `backend/src/services/inactivity.service.js` s `INACTIVE_AFTER_DAYS`, `daysSince` in `isInactive`.
- [x] **T3** – V istem servisu dodaj `listInactiveClients(trainerId, today)` (poizvedba strank, `groupBy` zadnjih treningov, filtriranje, razvrščanje).
- [x] **T4** – V `trainer.routes.js` dodaj `GET /api/trainer/inactive-clients`.
- [x] **T5** – Testi v `backend/tests/inactivity.test.js` (čiste funkcije, servis z mockom Prisme, 401/403).

## Celni del

- [x] **T6** – Ustvari komponento `frontend/src/components/InactiveClients.vue`.
- [x] **T7** – V `TrainerHomeView.vue` naloži neaktivne stranke in prikaži razdelek »Inactive clients«.
- [x] **T8** – Testi v `frontend/tests/InactiveClients.test.js`.

## Zaključek

- [x] **T9** – Lint in testi v `backend/` in `frontend/` so zeleni; ročni preizkus v brskalniku kot trener `ana@reptrack.test`.
- [x] **T10** – Odpri pull request z opisom (orodje, model, posegi, spremembe v `AGENTS.md`/skillih).
