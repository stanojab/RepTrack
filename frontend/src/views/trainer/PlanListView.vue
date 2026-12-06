<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api, { errorMessage } from '../../api/client.js';
import CopyPlanForm from '../../components/CopyPlanForm.vue';

const router = useRouter();
const plans = ref([]);
const clients = ref([]);
const error = ref('');

// Copying a plan (US-13): the id of the plan whose copy form is open
const copyingId = ref(null);
const copyBusy = ref(false);

const STATUS_NAMES = { Draft: 'Draft', Active: 'Active', Archived: 'Archived' };

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : '–';
}

async function copyPlan(planId, clientId) {
  copyBusy.value = true;
  error.value = '';
  try {
    const { data } = await api.post(`/plans/${planId}/copy`, { clientId });
    router.push(`/trainer/plans/${data.id}`);
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    copyBusy.value = false;
  }
}

onMounted(async () => {
  try {
    const [plansRes, clientsRes] = await Promise.all([api.get('/plans'), api.get('/trainer/clients')]);
    plans.value = plansRes.data;
    clients.value = clientsRes.data;
  } catch (err) {
    error.value = errorMessage(err);
  }
});
</script>

<template>
  <div class="heading">
    <h1>Training plans</h1>
    <RouterLink class="btn primary" to="/trainer/plans/new">New plan</RouterLink>
  </div>

  <p v-if="error" class="error">{{ error }}</p>
  <p v-if="!error && plans.length === 0">You have no plans yet.</p>

  <table v-if="plans.length > 0" class="table">
    <thead>
      <tr>
        <th>Title</th>
        <th>Client</th>
        <th>Status</th>
        <th>Created</th>
        <th>Published</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <template v-for="plan in plans" :key="plan.id">
        <tr>
          <td>{{ plan.title }}</td>
          <td>{{ plan.client.firstName }} {{ plan.client.lastName }}</td>
          <td><span class="badge">{{ STATUS_NAMES[plan.status] }}</span></td>
          <td>{{ formatDate(plan.createdAt) }}</td>
          <td>{{ formatDate(plan.publishedAt) }}</td>
          <td class="actions">
            <RouterLink :to="`/trainer/plans/${plan.id}`">{{ plan.status === 'Draft' ? 'Edit' : 'View' }}</RouterLink>
            <button type="button" class="link" @click="copyingId = plan.id">Copy</button>
          </td>
        </tr>
        <tr v-if="copyingId === plan.id">
          <td colspan="6">
            <CopyPlanForm
              :clients="clients"
              :busy="copyBusy"
              @copy="(clientId) => copyPlan(plan.id, clientId)"
              @cancel="copyingId = null"
            />
          </td>
        </tr>
      </template>
    </tbody>
  </table>
</template>

<style scoped>
.heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.actions {
  display: flex;
  gap: 12px;
}
.link {
  background: none;
  border: none;
  padding: 0;
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
  font: inherit;
}
</style>
