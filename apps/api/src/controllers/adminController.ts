import type { Context } from 'hono';
import { SyncService } from '../services/syncService.js';

export class AdminController {
  constructor(private readonly syncService: SyncService) {}

  sync = async (c: Context) => {
    const result = await this.syncService.runFullSync();
    return c.json(result);
  };

  syncStatus = async (c: Context) => c.json(await this.syncService.getStatus());
}
