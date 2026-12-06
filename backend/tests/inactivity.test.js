import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const findMany = vi.fn();
const groupBy = vi.fn();
vi.mock('../src/db.js', () => ({ default: { user: { findMany }, workoutLog: { groupBy } } }));
const { daysSince, isInactive, listInactiveClients, INACTIVE_AFTER_DAYS } = await import(
  '../src/services/inactivity.service.js'
);
const { default: app } = await import('../src/app.js');

const TODAY = new Date('2026-12-06T00:00:00Z');
const day = (s) => new Date(`${s}T00:00:00Z`);
const tokenFor = (role) => jwt.sign({ sub: 1, role }, process.env.JWT_SECRET);

describe('daysSince (US-11)', () => {
  it('is 0 for a workout today', () => {
    expect(daysSince(day('2026-12-06'), TODAY)).toBe(0);
  });

  it('counts whole days since the last workout', () => {
    expect(daysSince(day('2026-11-22'), TODAY)).toBe(14);
  });

  it('is null when the client has no workout', () => {
    expect(daysSince(null, TODAY)).toBeNull();
  });
});

describe('isInactive (US-11)', () => {
  it('is not inactive at exactly the limit of 7 days', () => {
    expect(INACTIVE_AFTER_DAYS).toBe(7);
    expect(isInactive(7)).toBe(false);
  });

  it('is inactive after more than 7 days', () => {
    expect(isInactive(8)).toBe(true);
  });

  it('is inactive when no workout was ever logged', () => {
    expect(isInactive(null)).toBe(true);
  });
});

describe('listInactiveClients (US-11)', () => {
  beforeEach(() => {
    findMany.mockReset();
    groupBy.mockReset();
  });

  it('queries only the active clients of the logged-in trainer', async () => {
    findMany.mockResolvedValue([]);
    await listInactiveClients(5, TODAY);
    expect(findMany.mock.calls[0][0].where).toEqual({ trainerId: 5, role: 'Client', isActive: true });
  });

  it('returns only inactive clients, the longest inactive first', async () => {
    findMany.mockResolvedValue([
      { id: 1, firstName: 'Marko', lastName: 'Novak' },
      { id: 2, firstName: 'Eva', lastName: 'Kos' },
      { id: 3, firstName: 'Nina', lastName: 'Krajnc' },
      { id: 4, firstName: 'Luka', lastName: 'Zupan' },
    ]);
    groupBy.mockResolvedValue([
      { clientId: 1, _max: { performedOn: day('2026-11-26') } }, // 10 days
      { clientId: 3, _max: { performedOn: day('2026-12-04') } }, // 2 days – active
      { clientId: 4, _max: { performedOn: day('2026-11-16') } }, // 20 days
    ]);

    const result = await listInactiveClients(5, TODAY);

    expect(result.map((c) => [c.firstName, c.daysSinceLastWorkout])).toEqual([
      ['Eva', null],
      ['Luka', 20],
      ['Marko', 10],
    ]);
    expect(result[1].lastWorkoutOn).toBe('2026-11-16');
  });

  it('returns an empty list when the trainer has no clients', async () => {
    findMany.mockResolvedValue([]);
    expect(await listInactiveClients(5, TODAY)).toEqual([]);
    expect(groupBy).not.toHaveBeenCalled();
  });
});

describe('GET /api/trainer/inactive-clients', () => {
  it('rejects a request without a token with 401', async () => {
    const res = await request(app).get('/api/trainer/inactive-clients');
    expect(res.status).toBe(401);
  });

  it('rejects a client with 403', async () => {
    const res = await request(app)
      .get('/api/trainer/inactive-clients')
      .set('Authorization', `Bearer ${tokenFor('Client')}`);
    expect(res.status).toBe(403);
  });
});
