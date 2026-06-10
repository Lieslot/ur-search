import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { CityMobileBuilding } from '../clients/cityMobileClient.js';
import type { MapSearchQuery, SortKey } from '../models/mapSearch.js';
import { parseJapaneseDateTime } from '../utils/date.js';

type PrismaTransaction = Prisma.TransactionClient;

function sortToOrderBy(sort: SortKey): Prisma.RoomOrderByWithRelationInput[] {
  switch (sort) {
    case 'cost_asc':
      return [{ totalMonthlyCost: 'asc' }, { firstSeenAt: 'desc' }];
    case 'cost_desc':
      return [{ totalMonthlyCost: 'desc' }, { firstSeenAt: 'desc' }];
    case 'built_year_desc':
      return [{ building: { builtDate: 'desc' } }, { firstSeenAt: 'desc' }];
    case 'newest':
    default:
      return [{ firstSeenAt: 'desc' }];
  }
}

function buildRoomWhere(query: MapSearchQuery, includeSelectedBuilding: boolean): Prisma.RoomWhereInput {
  const now = new Date();
  const minBuiltDate = query.maxBuildingAge
    ? new Date(now.getFullYear() - query.maxBuildingAge, now.getMonth(), now.getDate())
    : undefined;

  return {
    isActive: true,
    deletedAt: null,
    building: {
      lat: { gte: query.south, lte: query.north },
      lng: { gte: query.west, lte: query.east },
      ...(includeSelectedBuilding && query.selectedBuildingId ? { externalBuildingId: query.selectedBuildingId } : {}),
      ...(minBuiltDate ? { builtDate: { gte: minBuiltDate } } : {}),
    },
    ...(query.minTotalMonthlyCost ? { totalMonthlyCost: { gte: query.minTotalMonthlyCost } } : {}),
    ...(query.maxTotalMonthlyCost
      ? {
          totalMonthlyCost: {
            ...(query.minTotalMonthlyCost ? { gte: query.minTotalMonthlyCost } : {}),
            lte: query.maxTotalMonthlyCost,
          },
        }
      : {}),
    ...(query.minArea ? { area: { gte: query.minArea } } : {}),
    ...(query.maxArea
      ? {
          area: {
            ...(query.minArea ? { gte: query.minArea } : {}),
            lte: query.maxArea,
          },
        }
      : {}),
    ...(query.floorPlans.length > 0 ? { floorPlan: { in: query.floorPlans } } : {}),
  };
}

export class PropertyRepository {
  async findRoomsForMap(query: MapSearchQuery) {
    return prisma.room.findMany({
      where: buildRoomWhere(query, true),
      orderBy: sortToOrderBy(query.sort),
      take: 500,
      include: {
        building: {
          include: {
            accesses: {
              orderBy: [{ minutesOfWalkingStation: 'asc' }, { sortOrder: 'asc' }],
              take: 1,
            },
          },
        },
      },
    });
  }

  async findRoomsForMarkers(query: MapSearchQuery) {
    return prisma.room.findMany({
      where: buildRoomWhere(query, false),
      select: {
        building: {
          select: {
            externalBuildingId: true,
            lat: true,
            lng: true,
          },
        },
      },
    });
  }

  async upsertBuildingWithChildren(tx: PrismaTransaction, building: CityMobileBuilding, batchTime: Date) {
    const savedBuilding = await tx.building.upsert({
      where: { externalBuildingId: building.id },
      update: {
        name: building.name,
        propertyTypeId: building.propertyTypeId,
        prefecture: building.prefecture,
        ward: building.ward,
        wardId: building.wardId,
        address: building.address,
        lat: Number(building.position.lat),
        lng: Number(building.position.lng),
        builtDate: building.builtDate ? new Date(building.builtDate) : null,
        buildingStructure: building.buildingStructure,
        totalFloors: building.totalFloors,
        totalUnits: building.totalUnits,
        shopTel: building.shopTel,
        hasPanoramaView: building.hasPanoramaView,
        rawPayload: building as unknown as Prisma.InputJsonValue,
      },
      create: {
        externalBuildingId: building.id,
        name: building.name,
        propertyTypeId: building.propertyTypeId,
        prefecture: building.prefecture,
        ward: building.ward,
        wardId: building.wardId,
        address: building.address,
        lat: Number(building.position.lat),
        lng: Number(building.position.lng),
        builtDate: building.builtDate ? new Date(building.builtDate) : null,
        buildingStructure: building.buildingStructure,
        totalFloors: building.totalFloors,
        totalUnits: building.totalUnits,
        shopTel: building.shopTel,
        hasPanoramaView: building.hasPanoramaView,
        rawPayload: building as unknown as Prisma.InputJsonValue,
      },
    });

    await tx.access.deleteMany({ where: { buildingId: savedBuilding.id } });
    await tx.access.createMany({
      data: building.accesses.map((access, index) => ({
        buildingId: savedBuilding.id,
        lineId: access.lineId,
        lineName: access.lineName,
        stationId: access.stationId,
        stationName: access.stationName,
        minutesOfWalkingStation: access.minutesOfWalkingStation,
        busStation: access.busStation || null,
        minutesOnBus: access.minutesOnBus,
        minutesOfWalkingBus: access.minutesOfWalkingBus,
        sortOrder: index,
      })),
    });

    await tx.buildingPhoto.deleteMany({ where: { buildingId: savedBuilding.id } });
    if (building.buildingPhotos.length > 0) {
      await tx.buildingPhoto.createMany({
        data: building.buildingPhotos.map((photo) => ({
          buildingId: savedBuilding.id,
          externalPhotoId: photo.id,
          src: photo.src,
          alt: photo.alt,
          sortOrder: photo.sort,
          sourceUpdatedAt: parseJapaneseDateTime(photo.updatedAt),
        })),
      });
    }

    for (const room of building.vacantRoomsInfo) {
      const existing = await tx.room.findUnique({
        where: { externalRoomId: room.roomId },
        select: { id: true, firstSeenAt: true, isActive: true },
      });
      const managementFee = room.managementFee ?? 0;
      const sourceUpdatedAt = parseJapaneseDateTime(room.updatedAt);

      const savedRoom = await tx.room.upsert({
        where: { externalRoomId: room.roomId },
        update: {
          buildingId: savedBuilding.id,
          externalBuildingId: building.id,
          name: room.name,
          floor: room.floor,
          story: room.story,
          rent: room.rent,
          managementFee,
          totalMonthlyCost: room.rent + managementFee,
          floorPlan: room.floorPlan,
          area: room.size,
          depositFee: room.depositFee,
          keyMoney: room.keyMoney,
          sourceUpdatedAt,
          lastSeenAt: batchTime,
          reactivatedAt: existing && !existing.isActive ? batchTime : undefined,
          deletedAt: null,
          isActive: true,
          rawPayload: room as unknown as Prisma.InputJsonValue,
        },
        create: {
          externalRoomId: room.roomId,
          buildingId: savedBuilding.id,
          externalBuildingId: building.id,
          name: room.name,
          floor: room.floor,
          story: room.story,
          rent: room.rent,
          managementFee,
          totalMonthlyCost: room.rent + managementFee,
          floorPlan: room.floorPlan,
          area: room.size,
          depositFee: room.depositFee,
          keyMoney: room.keyMoney,
          sourceUpdatedAt,
          firstSeenAt: batchTime,
          lastSeenAt: batchTime,
          rawPayload: room as unknown as Prisma.InputJsonValue,
        },
      });

      await tx.roomPhoto.deleteMany({ where: { roomId: savedRoom.id } });
      if (room.photos.length > 0) {
        await tx.roomPhoto.createMany({
          data: room.photos.map((photo) => ({
            roomId: savedRoom.id,
            externalPhotoId: photo.id,
            src: photo.src,
            alt: photo.alt,
            sortOrder: photo.sort,
            sourceUpdatedAt: parseJapaneseDateTime(photo.updatedAt),
          })),
        });
      }
    }

    return {
      roomsUpserted: building.vacantRoomsInfo.length,
    };
  }

  async softDeleteMissingRooms(tx: PrismaTransaction, batchTime: Date) {
    const result = await tx.room.updateMany({
      where: {
        isActive: true,
        lastSeenAt: { lt: batchTime },
      },
      data: {
        isActive: false,
        deletedAt: batchTime,
      },
    });
    return result.count;
  }
}
