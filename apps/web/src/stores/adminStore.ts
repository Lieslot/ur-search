import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { SyncStatus } from '@clients/adminClient';
import * as adminClient from '@clients/adminClient';

export const useAdminStore = defineStore('admin', () => {
  const status = ref<SyncStatus | null>(null);
  const isTriggering = ref(false);

  async function loadStatus() {
    status.value = await adminClient.fetchSyncStatus();
  }

  async function triggerSync() {
    isTriggering.value = true;
    try {
      await adminClient.triggerSync();
      await loadStatus();
    } finally {
      isTriggering.value = false;
    }
  }

  return {
    status,
    isTriggering,
    loadStatus,
    triggerSync,
  };
});
