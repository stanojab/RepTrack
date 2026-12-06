<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../../stores/auth.js';
import api, { errorMessage } from '../../api/client.js';
import InactiveClients from '../../components/InactiveClients.vue';

const auth = useAuthStore();

// Clients who stopped logging workouts (US-11)
const inactiveClients = ref(null);
const error = ref('');

onMounted(async () => {
  try {
    inactiveClients.value = (await api.get('/trainer/inactive-clients')).data;
  } catch (err) {
    error.value = errorMessage(err);
  }
});
</script>

<template>
  <h1>Welcome, {{ auth.user.firstName }}</h1>
  <p>Trainer home.</p>
  <p class="links">
    <RouterLink class="btn primary" to="/trainer/clients">My clients</RouterLink>
    <RouterLink class="btn" to="/trainer/plans">Training plans</RouterLink>
  </p>

  <h2>Inactive clients</h2>
  <p v-if="error" class="error">{{ error }}</p>
  <InactiveClients v-else-if="inactiveClients" :clients="inactiveClients" />
</template>

<style scoped>
.links {
  display: flex;
  gap: 12px;
}
</style>
