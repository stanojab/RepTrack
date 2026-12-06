import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const planFindUnique = vi.fn();
const planCreate = vi.fn();
const planUpdate = vi.fn();
const userFindUnique = vi.fn();
vi.mock('../src/db.js', () => ({
  default: {
    trainingPlan: { findUnique: planFindUnique, create: planCreate, update: planUpdate },
    user: { findUnique: userFindUnique },
  },
}));
const { planToCopyData, copyPlan } = await import('../src/services/plan.service.js');
const { default: app } = await import('../src/app.js');

const TRAINER_ID = 2;
const tokenFor = (role) => jwt.sign({ sub: 1, role }, process.env.JWT_SECRET);

// A loaded plan as Prisma returns it with PLAN_INCLUDE
const original = {
  id: 10,
  trainerId: TRAINER_ID,
  clientId: 4,
  title: 'Strength block',
  goal: 'Build strength',
  status: 'Active',
  client: { id: 4, firstName: 'Marko', lastName: 'Novak' },
  days: [
    {
      id: 1,
      name: 'Day A',
      orderIndex: 0,
      exercises: [
        { id: 1, orderIndex: 0, targetSets: 3, targetReps: 8, targetWeightKg: '60.5', note: 'Slow down', exercise: { id: 1, name: 'Bench press' } },
        { id: 2, orderIndex: 1, targetSets: 3, targetReps: 10, targetWeightKg: null, note: null, exercise: { id: 2, name: 'Push-up' } },
      ],
    },
    {
      id: 2,
      name: 'Day B',
      orderIndex: 1,
      exercises: [{ id: 3, orderIndex: 0, targetSets: 5, targetReps: 5, targetWeightKg: '80', note: null, exercise: { id: 5, name: 'Squat' } }],
    },
  ],
};

describe('planToCopyData (US-13)', () => {
  it('adds "(copy)" to the title and keeps the goal', () => {
    const copy = planToCopyData(original);
    expect(copy.title).toBe('Strength block (copy)');
    expect(copy.goal).toBe('Build strength');
  });

  it('keeps the same days, exercises, targets and notes in the same order', () => {
    expect(planToCopyData(original).days).toEqual([
      {
        name: 'Day A',
        exercises: [
          { exerciseId: 1, targetSets: 3, targetReps: 8, targetWeightKg: 60.5, note: 'Slow down' },
          { exerciseId: 2, targetSets: 3, targetReps: 10, targetWeightKg: null, note: null },
        ],
      },
      { name: 'Day B', exercises: [{ exerciseId: 5, targetSets: 5, targetReps: 5, targetWeightKg: 80, note: null }] },
    ]);
  });
});

describe('copyPlan (US-13)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    planFindUnique.mockResolvedValue(original);
    userFindUnique.mockResolvedValue({ id: 5, role: 'Client', trainerId: TRAINER_ID });
    planCreate.mockImplementation(({ data }) => ({ ...original, id: 11, ...data, days: original.days }));
  });

  it('creates a draft for the chosen client of the trainer, whatever the status of the original', async () => {
    const copy = await copyPlan(TRAINER_ID, 10, 5);
    const { data } = planCreate.mock.calls[0][0];
    expect(data).toMatchObject({ clientId: 5, trainerId: TRAINER_ID, status: 'Draft', title: 'Strength block (copy)' });
    expect(data.days.create).toHaveLength(2);
    expect(copy.status).toBe('Draft');
  });

  it('never changes the original plan', async () => {
    await copyPlan(TRAINER_ID, 10, 5);
    expect(planUpdate).not.toHaveBeenCalled();
  });

  it('rejects a client of another trainer with 403', async () => {
    userFindUnique.mockResolvedValue({ id: 6, role: 'Client', trainerId: 99 });
    await expect(copyPlan(TRAINER_ID, 10, 6)).rejects.toMatchObject({ status: 403 });
    expect(planCreate).not.toHaveBeenCalled();
  });

  it('rejects a plan of another trainer with 403', async () => {
    planFindUnique.mockResolvedValue({ ...original, trainerId: 99 });
    await expect(copyPlan(TRAINER_ID, 10, 5)).rejects.toMatchObject({ status: 403 });
  });

  it('returns 404 for a plan that does not exist', async () => {
    planFindUnique.mockResolvedValue(null);
    await expect(copyPlan(TRAINER_ID, 999, 5)).rejects.toMatchObject({ status: 404 });
  });
});

describe('POST /api/plans/:id/copy', () => {
  it('rejects a request without a token with 401', async () => {
    const res = await request(app).post('/api/plans/10/copy').send({ clientId: 5 });
    expect(res.status).toBe(401);
  });

  it('rejects a client with 403', async () => {
    const res = await request(app)
      .post('/api/plans/10/copy')
      .set('Authorization', `Bearer ${tokenFor('Client')}`)
      .send({ clientId: 5 });
    expect(res.status).toBe(403);
  });
});
