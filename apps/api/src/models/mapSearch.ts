export type SortKey = 'newest' | 'cost_asc' | 'cost_desc' | 'built_year_desc';

export type MapBounds = {
  north: number;
  south: number;
  east: number;
  west: number;
};

export type MapSearchFilters = {
  minTotalMonthlyCost?: number;
  maxTotalMonthlyCost?: number;
  minArea?: number;
  maxArea?: number;
  floorPlans: string[];
  maxBuildingAge?: number;
  selectedBuildingId?: number;
  sort: SortKey;
};

export type MapSearchQuery = MapBounds & MapSearchFilters;

export type MapMarkerDto = {
  buildingId: number;
  lat: number;
  lng: number;
  vacantRoomCount: number;
};

export type RoomSearchDto = {
  roomId: number;
  buildingId: number;
  buildingName: string;
  roomName: string;
  rent: number;
  managementFee: number;
  totalMonthlyCost: number;
  floorPlan: string;
  area: number;
  address: string;
  nearestAccess: {
    lineName: string;
    stationName: string;
    walkMinutes: number;
  } | null;
  builtYear: number | null;
  firstSeenAt: string;
  sourceUpdatedAt: string | null;
  sourceUrl: string;
};

export type MapSearchResponse = {
  markers: MapMarkerDto[];
  rooms: RoomSearchDto[];
};
