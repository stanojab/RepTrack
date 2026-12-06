# 001 – Tehnični načrt: opozorilo o neaktivni stranki

Načrt za [spec.md](spec.md). Sledi skillu `add-api-endpoint` (route → service → Prisma) in skillu `write-tests`.

## Pregled

Neaktivnost se izračuna v zaledju ob vsaki zahtevi iz datuma zadnjega zabeleženega treninga (`WorkoutLog.performedOn`). Podatkovni model in migracije ostanejo nespremenjeni (ADR 0007 – izračunane vrednosti se ne shranjujejo). Celni del samo prikaže rezultat (ADR 0002 – poslovna pravila samo v zaledju).

## Zaledje

### Nov servis `backend/src/services/inactivity.service.js`

- `INACTIVE_AFTER_DAYS = 7` – meja neaktivnosti.
- `daysSince(date, today)` – čista funkcija: število celih dni med datumom zadnjega treninga in današnjim dnem (oba kot UTC polnoč, kot `performedOn`); `null`, če datuma ni.
- `isInactive(days)` – čista funkcija: `true`, če je `days` `null` (še ni treninga) ali večji od `INACTIVE_AFTER_DAYS`.
- `listInactiveClients(trainerId, today)`:
  1. `prisma.user.findMany` – aktivne stranke (`role: 'Client'`, `isActive: true`) s `trainerId` prijavljenega trenerja.
  2. `prisma.workoutLog.groupBy` po `clientId` z `_max.performedOn` – datum zadnjega treninga vseh strank v eni poizvedbi.
  3. Za vsako stranko izračuna `daysSinceLastWorkout`, obdrži neaktivne in jih razvrsti: najprej stranke brez treninga, nato po številu dni padajoče.
  4. Vrne `{ id, firstName, lastName, lastWorkoutOn: 'YYYY-MM-DD' | null, daysSinceLastWorkout: number | null }`.
- Današnji datum: funkcija `today()` iz `adherence.service.js` se izvozi in uporabi (en način računanja »danes« v celotnem zaledju).

### Končna točka

V `backend/src/routes/trainer.routes.js`:

```js
// GET /api/trainer/inactive-clients – the trainer's clients without a workout in the last 7 days (US-11)
router.get('/inactive-clients', ...)
```

Usmerjevalnik že uporablja `requireAuth, requireRole('Trainer')`, zato je dostop omejen na trenerja (401 brez žetona, 403 za druge vloge). Registracija v `app.js` ni potrebna, ker je `/api/trainer` že registriran.

## Celni del

- Nova predstavitvena komponenta `frontend/src/components/InactiveClients.vue`:
  - prop `clients` (seznam iz API-ja),
  - za vsako stranko ime in »N days since last workout« oziroma »No workouts logged yet«,
  - pri praznem seznamu »All your clients have logged a workout in the last 7 days.«
- `frontend/src/views/trainer/TrainerHomeView.vue` (nadzorna plošča trenerja): ob nalaganju pokliče `api.get('/trainer/inactive-clients')`, prikaže razdelek »Inactive clients« s komponento in napako z `errorMessage(err)`.

## Testi

- `backend/tests/inactivity.test.js`:
  - `daysSince` (isti dan = 0, razlika v dnevih, brez datuma = `null`),
  - `isInactive` (meja 7 dni ni neaktivna, 8 dni je, brez treninga je),
  - `listInactiveClients` z mockom Prisme (filtriranje aktivnih strank, razvrščanje, poizvedba samo za strankine trenerja),
  - API: `GET /api/trainer/inactive-clients` brez žetona 401, za vlogo `Client` 403.
- `frontend/tests/InactiveClients.test.js`: izpis števila dni, besedilo za stranko brez treninga, sporočilo pri praznem seznamu.

## Tveganja

- Časovni pas: `performedOn` je shranjen kot datum (UTC polnoč), zato se tudi »danes« računa kot UTC polnoč lokalnega koledarskega dne – enako kot pri upoštevanju načrta.
