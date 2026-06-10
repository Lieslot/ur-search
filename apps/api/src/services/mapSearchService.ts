import type { MapMarkerDto, MapSearchResponse, RoomSearchDto } from '../models/mapSearch.js';
import { PropertyRepository } from '../repositories/propertyRepository.js';

export class MapSearchService {
  constructor(private readonly propertyRepository = new PropertyRepository()) {}

  async search(query: Parameters<PropertyRepository['findRoomsForMap']>[0]): Promise<MapSearchResponse> {
    const [markerRows, rows] = await Promise.all([
      this.propertyRepository.findRoomsForMarkers(query),
      this.propertyRepository.findRoomsForMap(query),
    ]);
    const markerMap = new Map<number, MapMarkerDto>();

    markerRows.forEach((room) => {
      const buildingId = room.building.externalBuildingId;
      const existingMarker = markerMap.get(buildingId);
      if (existingMarker) {
        existingMarker.vacantRoomCount += 1;
      } else {
        markerMap.set(buildingId, {
          buildingId,
          lat: Number(room.building.lat),
          lng: Number(room.building.lng),
          vacantRoomCount: 1,
        });
      }
    });

    const rooms: RoomSearchDto[] = rows.map((room) => {
      const buildingId = room.building.externalBuildingId;
      const nearestAccess = room.building.accesses[0];
      return {
        roomId: room.externalRoomId,
        buildingId,
        buildingName: room.building.name,
        roomName: room.name,
        rent: room.rent,
        managementFee: room.managementFee,
        totalMonthlyCost: room.totalMonthlyCost,
        floorPlan: room.floorPlan,
        area: Number(room.area),
        address: `${room.building.prefecture}${room.building.ward}${room.building.address}`,
        nearestAccess: nearestAccess
          ? {
              lineName: nearestAccess.lineName,
              stationName: nearestAccess.stationName,
              walkMinutes: nearestAccess.minutesOfWalkingStation,
            }
          : null,
        builtYear: room.building.builtDate ? room.building.builtDate.getFullYear() : null,
        firstSeenAt: room.firstSeenAt.toISOString(),
        sourceUpdatedAt: room.sourceUpdatedAt?.toISOString() ?? null,
        sourceUrl: `https://www.citymobile.co.jp/catalog/${buildingId}/${room.externalRoomId}`,
      };
    });

    return {
      markers: [...markerMap.values()],
      rooms,
    };
  }
}
