import { requestJson } from './httpClient';

export type SyncStatus = {
  isRunning: boolean;
  latest: unknown;
};

export function triggerSync(): Promise<unknown> {
  return requestJson('/api/admin/sync', { method: 'POST' });
}

export function fetchSyncStatus(): Promise<SyncStatus> {
  return requestJson('/api/admin/sync/status');
}
