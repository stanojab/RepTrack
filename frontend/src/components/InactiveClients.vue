<script setup>
// Clients without a workout in the last 7 days (US-11), as returned by GET /api/trainer/inactive-clients
defineProps({
  clients: { type: Array, required: true },
});

function inactivity(client) {
  if (client.daysSinceLastWorkout === null) return 'No workouts logged yet';
  const days = client.daysSinceLastWorkout;
  return `${days} ${days === 1 ? 'day' : 'days'} since last workout`;
}
</script>

<template>
  <p v-if="clients.length === 0" class="muted">All your clients have logged a workout in the last 7 days.</p>
  <ul v-else class="inactive">
    <li v-for="c in clients" :key="c.id">
      <strong>{{ c.firstName }} {{ c.lastName }}</strong>
      <span class="badge">{{ inactivity(c) }}</span>
    </li>
  </ul>
</template>

<style scoped>
.inactive {
  list-style: none;
  padding: 0;
}
.inactive li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 0;
  border-bottom: 1px solid #ddd;
}
.muted {
  color: #777;
}
</style>
