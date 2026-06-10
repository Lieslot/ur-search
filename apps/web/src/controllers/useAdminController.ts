import { useAdminStore } from '@stores/adminStore';

export function useAdminController() {
  const adminStore = useAdminStore();

  async function initialize() {
    await adminStore.loadStatus();
  }

  async function triggerSync() {
    await adminStore.triggerSync();
  }

  return {
    initialize,
    triggerSync,
  };
}
