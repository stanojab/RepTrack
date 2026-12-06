#!/usr/bin/env node
// RepTrack MCP server: lets a coding agent use the RepTrack application through its existing REST API.
// Runs over stdio; started by the agent from .mcp.json.
import { readFile } from 'node:fs/promises';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { apiRequest } from './api.js';

const server = new McpServer({ name: 'reptrack', version: '0.1.0' });

// Tool results: JSON text for the agent, or an error the agent can read and react to
const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const fail = (err) => ({ content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true });

async function run(fn) {
  try {
    return ok(await fn());
  } catch (err) {
    return fail(err);
  }
}

const id = (what) => z.number().int().positive().describe(`Id of the ${what}`);

// ---------- Tools: reading ----------

server.registerTool(
  'list_clients',
  {
    title: 'List clients',
    description:
      "Lists the agent trainer's clients with this week's plan adherence, their active plan (if any) and the date of the last workout. Use it to find a client's id before creating a plan.",
    inputSchema: {},
    annotations: { readOnlyHint: true },
  },
  async () => run(() => apiRequest('GET', '/trainer/clients')),
);

server.registerTool(
  'list_exercises',
  {
    title: 'List exercises',
    description:
      'Lists the active exercises of the catalogue (id, name, muscle group, description). Use the ids in create_draft_plan. Optionally filter by muscle group, e.g. "Legs".',
    inputSchema: {
      muscleGroup: z
        .string()
        .trim()
        .min(1)
        .max(50)
        .optional()
        .describe('Only exercises of this muscle group (case-insensitive), e.g. Chest, Back, Legs, Shoulders, Arms, Core'),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ muscleGroup }) =>
    run(async () => {
      const exercises = await apiRequest('GET', '/exercises');
      if (!muscleGroup) return exercises;
      return exercises.filter((e) => e.muscleGroup.toLowerCase() === muscleGroup.toLowerCase());
    }),
);

// ---------- Tools: writing ----------

const planExercise = z.object({
  exerciseId: id('exercise from list_exercises'),
  targetSets: z.number().int().min(1).max(20).describe('Target number of sets (1–20)'),
  targetReps: z.number().int().min(1).max(100).describe('Target repetitions per set (1–100)'),
  targetWeightKg: z.number().min(0).max(500).optional().describe('Target weight in kg; omit for bodyweight exercises'),
  note: z.string().trim().max(200).optional().describe('Short note for the client, e.g. technique cue'),
});

const planDay = z.object({
  name: z.string().trim().min(1).max(80).describe('Name of the training day, e.g. "Day A – Upper body"'),
  exercises: z.array(planExercise).min(1).max(15).describe('Exercises of the day in order (at least one)'),
});

server.registerTool(
  'create_draft_plan',
  {
    title: 'Create draft plan',
    description:
      "Creates a new training plan as a Draft for one of the agent trainer's clients. The client does not see it until it is published with publish_plan. Returns the created plan with its id.",
    inputSchema: {
      clientId: id('client from list_clients'),
      title: z.string().trim().min(1).max(100).describe('Plan title'),
      goal: z.string().trim().max(200).optional().describe('Goal of the plan, e.g. "Build general strength"'),
      days: z.array(planDay).min(1).max(7).describe('Training days in order (1–7)'),
    },
  },
  async ({ clientId, title, goal, days }) => run(() => apiRequest('POST', '/plans', { clientId, title, goal, days })),
);

server.registerTool(
  'publish_plan',
  {
    title: 'Publish plan',
    description:
      "Publishes a Draft plan: it becomes the client's Active plan and the client's previous active plan is archived. Only drafts can be published. Use it only when the user asked for the plan to be published.",
    inputSchema: { planId: id('draft plan from create_draft_plan') },
    annotations: { destructiveHint: true },
  },
  async ({ planId }) => run(() => apiRequest('POST', `/plans/${planId}/publish`)),
);

// ---------- Resource ----------

server.registerResource(
  'data-model',
  'reptrack://data-model',
  {
    title: 'RepTrack data model and business rules',
    description: 'Entities, plan statuses and the rules the API enforces. Read before creating or publishing plans.',
    mimeType: 'text/markdown',
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: 'text/markdown',
        text: await readFile(new URL('../resources/data-model.md', import.meta.url), 'utf8'),
      },
    ],
  }),
);

await server.connect(new StdioServerTransport());
