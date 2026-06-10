<script setup lang="ts">
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useAuthController } from '@controllers/useAuthController';
import { useAuthStore } from '@stores/authStore';
import LoginPage from './login-page/LoginPage.vue';
import MapSearchPage from './map-search-page/MapSearchPage.vue';

const authStore = useAuthStore();
const { isAuthenticated, isLoading } = storeToRefs(authStore);
const authController = useAuthController();

onMounted(() => {
  void authController.initialize();
});
</script>

<template>
  <main>
    <div v-if="isLoading" class="app-loading">Loading...</div>
    <MapSearchPage v-else-if="isAuthenticated" />
    <LoginPage v-else />
  </main>
</template>
