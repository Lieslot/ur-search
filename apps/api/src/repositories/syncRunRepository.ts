import { prisma } from '../config/prisma.js';

export class SyncRunRepository {
  createRunning() {
    return prisma.syncRun.create({
      data: {
        status: 'RUNNING',
      },
    });
  }

  markSuccess(
    id: string,
    data: {
      totalPages: number;
      fetchedPages: number;
      buildingsUpserted: number;
      roomsUpserted: number;
      roomsSoftDeleted: number;
    },
  ) {
    return prisma.syncRun.update({
      where: { id },
      data: {
        ...data,
        status: 'SUCCESS',
        finishedAt: new Date(),
      },
    });
  }

  markFailed(id: string, errorMessage: string, fetchedPages: number) {
    return prisma.syncRun.update({
      where: { id },
      data: {
        status: 'FAILED',
        errorMessage,
        fetchedPages,
        finishedAt: new Date(),
      },
    });
  }

  findLatest() {
    return prisma.syncRun.findFirst({
      orderBy: { startedAt: 'desc' },
    });
  }
}
