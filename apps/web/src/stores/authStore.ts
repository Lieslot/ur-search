import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { AuthUser } from '@clients/authClient';
import * as authClient from '@clients/authClient';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null);
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);
  const isAuthenticated = computed(() => user.value !== null);

  async function loadMe() {
    isLoading.value = true;
    try {
      const response = await authClient.fetchMe();
      user.value = response.user;
    } finally {
      isLoading.value = false;
    }
  }

  async function login(email: string, password: string) {
    isLoading.value = true;
    errorMessage.value = null;
    try {
      const response = await authClient.login(email, password);
      user.value = response.user;
    } catch (error) {
      errorMessage.value = '로그인에 실패했습니다.';
      throw error;
    } finally {
      isLoading.value = false;
    }
  }

  async function logout() {
    await authClient.logout();
    user.value = null;
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    errorMessage,
    loadMe,
    login,
    logout,
  };
});
