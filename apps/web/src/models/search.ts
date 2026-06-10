export type SortKey = 'newest' | 'cost_asc' | 'cost_desc' | 'built_year_desc';

export type SearchBounds = {
  north: number;
  south: number;
  east: number;
  west: number;
};

export type SearchFilters = {
  minTotalMonthlyCost?: number;
  maxTotalMonthlyCost?: number;
  minArea?: number;
  maxArea?: number;
  floorPlans: string[];
  maxBuildingAge?: number;
};

export type SearchState = {
  center: {
    lat: number;
    lng: number;
  };
  zoom: number;
  bounds: SearchBounds | null;
  filters: SearchFilters;
  sort: SortKey;
  selectedBuildingId: number | null;
};

export type MapMarker = {
  buildingId: number;
  lat: number;
  lng: number;
  vacantRoomCount: number;
};

export type RoomSearchResult = {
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
  markers: MapMarker[];
  rooms: RoomSearchResult[];
};

export const DEFAULT_SEARCH_STATE: SearchState = {
  center: {
    lat: 35.6938,
    lng: 139.7034,
  },
  zoom: 13,
  bounds: null,
  filters: {
    floorPlans: [],
  },
  sort: 'newest',
  selectedBuildingId: null,
};
