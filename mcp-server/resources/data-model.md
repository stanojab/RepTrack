# RepTrack – data model and business rules

RepTrack connects personal trainers with their clients: the trainer publishes a training plan, the client logs workouts against it, the trainer reviews them.

## Entities

| Entity | Main fields | Notes |
|---|---|---|
| User | id, firstName, lastName, email, role (`Client`, `Trainer`, `Admin`), trainerId, isActive | A client belongs to exactly one trainer (`trainerId`). |
| Exercise | id, name, muscleGroup, description | Shared catalogue; plans may use only active exercises. |
| TrainingPlan | id, title, goal, status (`Draft`, `Active`, `Archived`), clientId, trainerId, publishedAt, archivedAt | A plan of one trainer for one client. |
| PlanDay | id, name, orderIndex | A training day of a plan, e.g. "Day A – Upper body". |
| PlanExercise | exerciseId, orderIndex, targetSets, targetReps, targetWeightKg (optional), note (optional) | An exercise of a training day with its targets. |
| WorkoutLog | id, performedOn (date), status (`Logged`, `Reviewed`), clientNote, trainerFeedback | A workout the client logged for one plan day. |
| LoggedSet | exerciseId, setNumber, reps, weightKg, isPersonalRecord | One performed set. |

## Rules

- A trainer works only with **their own clients** and their own plans (otherwise 403).
- A new plan is a **Draft** and is not visible to the client. Only a draft can be edited.
- **Publishing** a draft makes it the client's **Active** plan and archives the client's previous active plan in the same step: a client never has two active plans. An archived plan cannot be edited or published again.
- A plan needs a title and at least one training day; every day needs a name and at least one exercise. Target sets and reps are whole numbers greater than 0; the target weight is 0 or more (or empty for bodyweight exercises).
- Clients log workouts only for days of their active plan; trainers review them and write feedback.
- Weekly **plan adherence** = workouts logged this week ÷ training days of the active plan (max 100 %), calculated on request.
- A client is **inactive** when they have not logged a workout for more than 7 days (or never).

## Typical agent workflow

1. `list_clients` – find the client and check whether they already have an active plan.
2. `list_exercises` – choose exercise ids from the catalogue.
3. `create_draft_plan` – create the plan as a draft.
4. `publish_plan` – only when the user asked for the plan to be published.
