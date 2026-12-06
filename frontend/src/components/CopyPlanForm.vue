<script setup>
import { ref } from 'vue';

// Choosing the client for a copy of a plan (US-13); the parent view calls the API
defineProps({
  clients: { type: Array, required: true },
  busy: { type: Boolean, default: false },
});
const emit = defineEmits(['copy', 'cancel']);

const clientId = ref('');
</script>

<template>
  <form class="copy-form" @submit.prevent="emit('copy', Number(clientId))">
    <label for="copy-client">Copy for</label>
    <select id="copy-client" v-model="clientId" required>
      <option value="" disabled>Choose a client</option>
      <option v-for="c in clients" :key="c.id" :value="c.id">{{ c.firstName }} {{ c.lastName }}</option>
    </select>
    <button type="submit" class="btn primary" :disabled="!clientId || busy">Create copy</button>
    <button type="button" class="btn" @click="emit('cancel')">Cancel</button>
  </form>
</template>

<style scoped>
.copy-form {
  display: flex;
  align-items: center;
  gap: 8px;
}
.copy-form label {
  white-space: nowrap;
}
/* The global styles make selects in tables full width */
.copy-form select {
  width: auto;
  min-width: 200px;
}
</style>
