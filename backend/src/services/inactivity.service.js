import prisma from '../db.js';
import { today as todayUtc } from './adherence.service.js';

// US-11: a client without a workout for more than this many days is inactive
export const INACTIVE_AFTER_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

// Whole days between the last workout and today (both UTC midnight dates); null if there is no workout
export function daysSince(date, today = todayUtc()) {
  if (!date) return null;
  return Math.floor((today.getTime() - new Date(date).getTime()) / DAY_MS);
}

// A client who never logged a workout, or not for more than INACTIVE_AFTER_DAYS days, is inactive
export function isInactive(days) {
  return days === null || days > INACTIVE_AFTER_DAYS;
}

// The trainer's active clients that are inactive, the longest inactive first (never logged = first).
// Calculated on request, never stored (ADR 0007).
export async function listInactiveClients(trainerId, today = todayUtc()) {
  const clients = await prisma.user.findMany({
    where: { trainerId, role: 'Client', isActive: true },
    select: { id: true, firstName: true, lastName: true },
  });
  if (clients.length === 0) return [];

  const lastWorkouts = await prisma.workoutLog.groupBy({
    by: ['clientId'],
    where: { clientId: { in: clients.map((c) => c.id) } },
    _max: { performedOn: true },
  });
  const lastByClient = new Map(lastWorkouts.map((w) => [w.clientId, w._max.performedOn]));

  return clients
    .map((client) => {
      const last = lastByClient.get(client.id) || null;
      return {
        ...client,
        lastWorkoutOn: last ? last.toISOString().slice(0, 10) : null,
        daysSinceLastWorkout: daysSince(last, today),
      };
    })
    .filter((client) => isInactive(client.daysSinceLastWorkout))
    .sort((a, b) => {
      if (a.daysSinceLastWorkout === b.daysSinceLastWorkout) return a.lastName.localeCompare(b.lastName);
      if (a.daysSinceLastWorkout === null) return -1;
      if (b.daysSinceLastWorkout === null) return 1;
      return b.daysSinceLastWorkout - a.daysSinceLastWorkout;
    });
}
