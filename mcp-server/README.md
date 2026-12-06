# RepTrack MCP server

An [MCP](https://modelcontextprotocol.io) server that lets a coding agent **use** the RepTrack application: it reads the trainer's clients and the exercise catalogue, and creates and publishes training plans. It is built with the official [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) (`@modelcontextprotocol/sdk`, used from JavaScript like the rest of the project) and runs locally over stdio.

The server does not access the database. It calls the **existing REST API** of the backend, so all business rules, validations and permissions of the backend apply to the agent as well.

## Agent account and credentials

The server logs in through the normal login (`POST /api/auth/login`) with its **own trainer account**, separate from the people using the app. That account has its own client, Tina Vidmar (`tina@reptrack.test`), so the agent works only with its own data.

The credentials are read from environment variables and are never stored in the repository:

| Variable | Meaning | Default |
|---|---|---|
| `REPTRACK_API_URL` | Address of the backend | `http://localhost:3000` |
| `REPTRACK_EMAIL` | Email of the agent account | – (required) |
| `REPTRACK_PASSWORD` | Password of the agent account | – (required) |

Create the agent account once, with a password of your choice:

1. In `backend/.env` set `AGENT_EMAIL=agent@reptrack.test` and `AGENT_PASSWORD=<your password>` (see `backend/.env.example`; `.env` is ignored by git).
2. Run `npx prisma db seed` in `backend/`. The seed creates the account and its client only when both variables are set.

## Running

```bash
# 1. Database and backend (see the main README)
docker compose up -d db
cd backend && npm run dev

# 2. Dependencies of the MCP server
cd mcp-server
npm ci
```

The agent starts the server itself from [`.mcp.json`](../.mcp.json) (server `reptrack`, command `node mcp-server/src/index.js`). Set the variables in the shell and start Claude Code in the project folder:

- macOS, Linux or Git Bash:
  ```bash
  export REPTRACK_EMAIL=agent@reptrack.test
  export REPTRACK_PASSWORD='<your password>'
  claude
  ```
- Windows PowerShell:
  ```powershell
  $env:REPTRACK_EMAIL = 'agent@reptrack.test'
  $env:REPTRACK_PASSWORD = '<your password>'
  claude
  ```

On the first start, approve the project MCP server `reptrack`. Check the connection with `claude mcp list` (`reptrack: node mcp-server/src/index.js - ✔ Connected`).

To use the deployed backend instead of the local one, also set `REPTRACK_API_URL=https://reptrack-backend-latest.onrender.com` (the agent account must then exist in that database).

## Tools

All inputs are validated with Zod schemas before the API is called; invalid input is rejected with a message that names the wrong field. Errors of the API (e.g. 403 for a client of another trainer, 409 for publishing a non-draft) are returned to the agent as tool errors with the backend's message.

| Tool | Type | Arguments | What it does |
|---|---|---|---|
| `list_clients` | read | – | The agent trainer's clients with weekly plan adherence, active plan and last workout date (`GET /api/trainer/clients`). |
| `list_exercises` | read | `muscleGroup?` (string, e.g. `Legs`) | Active exercises of the catalogue, optionally filtered by muscle group (`GET /api/exercises`). |
| `create_draft_plan` | write | `clientId` (int > 0), `title` (1–100 chars), `goal?` (≤ 200), `days` (1–7 days, each with `name` and 1–15 `exercises`: `exerciseId`, `targetSets` 1–20, `targetReps` 1–100, `targetWeightKg?` 0–500, `note?` ≤ 200) | Creates a new plan as a Draft for one of the agent's clients (`POST /api/plans`). |
| `publish_plan` | write | `planId` (int > 0) | Publishes a draft: it becomes the client's active plan and the previous one is archived (`POST /api/plans/:id/publish`). |

## Resources

| URI | Content |
|---|---|
| `reptrack://data-model` | The data model (users, exercises, plans, days, workouts, sets), plan statuses, the business rules the API enforces and the typical workflow of the tools ([`resources/data-model.md`](resources/data-model.md)). |

## Example of use with the agent

Prompt given to Claude Code in the project folder:

> Using the reptrack MCP server, read the reptrack://data-model resource, then create a 2-day beginner full-body training plan for my client Tina Vidmar with exercises from the catalogue, and publish it.

What the agent did:

1. Read the resource `reptrack://data-model` (rules: draft first, one active plan, valid targets).
2. `list_clients` → found Tina Vidmar (id 8) without an active plan.
3. `list_exercises` → got the exercise ids from the catalogue.
4. `create_draft_plan` → created the draft plan 3 for client 8:
   - **Day A – Full body:** Squat 3×8 @ 20 kg, Bench press 3×8 @ 20 kg, Barbell row 3×10 @ 20 kg, Plank 3×30
   - **Day B – Full body:** Romanian deadlift 3×10 @ 20 kg, Overhead press 3×8 @ 15 kg, Push-up 3×8, Lateral raise 2×12 @ 4 kg, Plank 3×30
5. `publish_plan` with `planId: 3` → the plan "Beginner Full Body – 2 days" became Tina's active plan.

The agent also pointed out that the plan has only a repetitions field, so it entered the plank as 30 "reps" with a note that it means a 30-second hold.
