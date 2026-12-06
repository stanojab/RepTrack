# 002 – Tehnični načrt: kopiranje načrta

Načrt za [spec.md](spec.md). Sledi skillom `add-api-endpoint` in `write-tests`.

## Pregled

Kopija se ustvari v zaledju iz obstoječega načrta, ki ga servis že zna naložiti z dnevi in vajami (`PLAN_INCLUDE`), in z obstoječima pomožnima funkcijama za preverjanje lastništva (`getOwnPlan`, `assertOwnClient`) in ustvarjanje dni (`daysCreateData`). Podatkovni model ostane nespremenjen.

## Zaledje (`backend/src/services/plan.service.js`)

- `planToCopyData(plan)` – čista funkcija: iz naloženega načrta vrne podatke za kopijo `{ title: '<title> (copy)', goal, days: [{ name, exercises: [{ exerciseId, targetSets, targetReps, targetWeightKg, note }] }] }`; vrstni red dni in vaj ostane enak, teže se pretvorijo v števila.
- `copyPlan(trainerId, planId, clientId)`:
  1. `getOwnPlan` – 404, če načrt ne obstaja, 403, če ni trenerjev,
  2. `assertOwnClient` – 403, če stranka ni trenerjeva,
  3. `prisma.trainingPlan.create` s stanjem `Draft`, izbrano stranko in dnevi iz `daysCreateData(copy.days)`,
  4. vrne `formatPlan(...)` nove kopije.
- Izvirnik se samo bere, nikoli posodobi.

### Končna točka (`backend/src/routes/plan.routes.js`)

```js
// POST /api/plans/:id/copy – copy any of the trainer's plans as a new draft for one of their clients (US-13)
// body: { clientId }
```

Vrne 201. Usmerjevalnik že uporablja `requireAuth, requireRole('Trainer')`.

## Celni del

- Nova komponenta `frontend/src/components/CopyPlanForm.vue`:
  - prop `clients` (trenerjeve stranke), prop `busy`,
  - izbira stranke in gumba »Create copy« (onemogočen brez izbrane stranke) in »Cancel«,
  - dogodka `copy` (z `clientId`) in `cancel`; komponenta sama ne kliče API-ja.
- `frontend/src/views/trainer/PlanListView.vue`:
  - ob nalaganju poleg načrtov naloži še `/trainer/clients`,
  - gumb »Copy« v vrstici načrta prikaže `CopyPlanForm` pod to vrstico,
  - ob dogodku `copy` pokliče `POST /plans/:id/copy` in preusmeri na `/trainer/plans/<novi id>`; napako prikaže z `errorMessage`.

## Testi

- `backend/tests/copyPlan.test.js`:
  - `planToCopyData` (naslov s pripono, enaki dnevi, vaje, cilji in opombe v enakem vrstnem redu),
  - `copyPlan` z mockom Prisme (ustvari `Draft` za izbrano stranko, izvirnik ne posodobi, 403 za tujo stranko, 403 za tuj načrt, 404 za neobstoječ načrt),
  - API: `POST /api/plans/1/copy` brez žetona 401, za vlogo `Client` 403.
- `frontend/tests/CopyPlanForm.test.js`: prikaz strank, onemogočen gumb brez izbire, dogodek `copy` z izbrano stranko, dogodek `cancel`.
