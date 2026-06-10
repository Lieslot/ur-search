import { useAuthStore } from '@stores/authStore';

export function useAuthController() {
  const authStore = useAuthStore();

  async function initialize() {
    await authStore.loadMe();
  }

  async function login(email: string, password: string) {
    await authStore.login(email, password);
  }

  async function logout() {
    await authStore.logout();
  }

  return {
    initialize,
    login,
    logout,
  };
}
