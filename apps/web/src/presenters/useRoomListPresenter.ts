import { computed } from 'vue';
import type { RoomSearchResult } from '@models/search';
import { formatArea, formatYen } from '@utils/format';

export function useRoomListPresenter(rooms: () => RoomSearchResult[]) {
  const items = computed(() =>
    rooms().map((room) => ({
      key: `${room.buildingId}-${room.roomId}`,
      title: `${room.buildingName} ${room.roomName}`,
      costLabel: `${formatYen(room.totalMonthlyCost)} / 월`,
      rentLabel: `월세 ${formatYen(room.rent)} + 관리비 ${formatYen(room.managementFee)}`,
      floorPlanLabel: `${room.floorPlan} · ${formatArea(room.area)}`,
      addressLabel: room.address,
      accessLabel: room.nearestAccess
        ? `${room.nearestAccess.lineName} ${room.nearestAccess.stationName} 도보 ${room.nearestAccess.walkMinutes}분`
        : '역 정보 없음',
      builtYearLabel: room.builtYear ? `${room.builtYear}년 준공` : '준공연도 미상',
      sourceUrl: room.sourceUrl,
      firstSeenAt: room.firstSeenAt,
    })),
  );

  return {
    items,
  };
}
