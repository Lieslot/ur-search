import { prisma } from '../config/prisma.js';
import { CityMobileClient } from '../clients/cityMobileClient.js';
import { PropertyRepository } from '../repositories/propertyRepository.js';
import { SyncRunRepository } from '../repositories/syncRunRepository.js';

export class SyncService {
  private isRunning = false;

  constructor(
    private readonly cityMobileClient = new CityMobileClient(),
    private readonly propertyRepository = new PropertyRepository(),
    private readonly syncRunRepository = new SyncRunRepository(),
  ) {}

  startScheduler() {
    setInterval(() => {
      void this.runFullSync().catch((error) => {
        console.error('Scheduled sync failed', error);
      });
    }, 60 * 60 * 1000);
  }

  async runFullSync() {
    if (this.isRunning) {
      return { started: false, reason: 'already_running' as const };
    }

    this.isRunning = true;
    const syncRun = await this.syncRunRepository.createRunning();
    const batchTime = new Date();
    let fetchedPages = 0;
    let totalPages = 0;
    let buildingsUpserted = 0;
    let roomsUpserted = 0;

    try {
      const firstPage = await this.cityMobileClient.fetchTokyoBuildings(1, 10);
      totalPages = firstPage.totalPage;

      for (let page = 1; page <= totalPages; page += 1) {
        const payload = page === 1 ? firstPage : await this.cityMobileClient.fetchTokyoBuildings(page, 10);
        await prisma.$transaction(async (tx) => {
          for (const building of payload.items) {
            await this.propertyRepository.upsertBuildingWithChildren(tx, building, batchTime);
            buildingsUpserted += 1;
            roomsUpserted += building.vacantRoomsInfo.length;
          }
        });
        fetchedPages += 1;
      }

      const roomsSoftDeleted = await prisma.$transaction((tx) =>
        this.propertyRepository.softDeleteMissingRooms(tx, batchTime),
      );

      await this.syncRunRepository.markSuccess(syncRun.id, {
        totalPages,
        fetchedPages,
        buildingsUpserted,
        roomsUpserted,
        roomsSoftDeleted,
      });

      return { started: true, status: 'success' as const };
    } catch (error) {
      await this.syncRunRepository.markFailed(
        syncRun.id,
        error instanceof Error ? error.message : String(error),
        fetchedPages,
      );
      throw error;
    } finally {
      this.isRunning = false;
    }
  }

  async getStatus() {
    return {
      isRunning: this.isRunning,
      latest: await this.syncRunRepository.findLatest(),
    };
  }
}
