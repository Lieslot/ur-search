<script setup lang="ts">
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useAuthController } from '@controllers/useAuthController';
import { useAuthStore } from '@stores/authStore';

const email = ref('');
const password = ref('');
const authStore = useAuthStore();
const { errorMessage, isLoading } = storeToRefs(authStore);
const authController = useAuthController();

async function submit() {
  await authController.login(email.value, password.value);
}
</script>

<template>
  <section class="login-page">
    <form class="login-panel" @submit.prevent="submit">
      <h1>UR Search</h1>
      <label>
        Email
        <input v-model="email" type="email" autocomplete="username" required />
      </label>
      <label>
        Password
        <input v-model="password" type="password" autocomplete="current-password" required />
      </label>
      <p v-if="errorMessage" class="form-error">{{ errorMessage }}</p>
      <button type="submit" :disabled="isLoading">{{ isLoading ? 'Signing in...' : 'Sign in' }}</button>
    </form>
  </section>
</template>
