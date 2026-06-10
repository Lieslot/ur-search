export type CityMobileAccess = {
  lineName: string;
  lineId: number | null;
  stationName: string;
  stationId: number | null;
  minutesOfWalkingStation: number;
  busStation: string;
  minutesOnBus: number;
  minutesOfWalkingBus: number;
};

export type CityMobilePhoto = {
  id: number;
  src: string;
  alt: string;
  sort: number;
  updatedAt: string;
};

export type CityMobileRoom = {
  buildingId: number;
  roomId: number;
  name: string;
  floor: number | null;
  story: number | null;
  rent: number;
  managementFee: number | null;
  floorPlan: string;
  size: number;
  depositFee: number | null;
  keyMoney: number | null;
  photos: CityMobilePhoto[];
  prefecture: string;
  ward: string;
  address: string;
  updatedAt: string;
};

export type CityMobileBuilding = {
  id: number;
  name: string;
  propertyTypeId: number | null;
  prefecture: string;
  ward: string;
  wardId: number | null;
  address: string;
  accesses: CityMobileAccess[];
  builtDate: string | null;
  minFloorPlan: string | null;
  maxFloorPlan: string | null;
  minArea: number | null;
  maxArea: number | null;
  minRent: number | null;
  maxRent: number | null;
  managementFee: number | null;
  depositFee: number | null;
  keyMoney: number | null;
  buildingStructure: string | null;
  totalFloors: number | null;
  totalUnits: number | null;
  shopTel: string | null;
  hasPanoramaView: boolean;
  buildingPhotos: CityMobilePhoto[];
  nearbyPhotos: CityMobilePhoto[];
  position: {
    lat: string;
    lng: string;
  };
  vacantRoomsInfo: CityMobileRoom[];
};

export type CityMobileSearchResponse = {
  count: number;
  totalPage: number;
  items: CityMobileBuilding[];
};

const CITY_MOBILE_BUILDINGS_URL = 'https://api.citymobile.co.jp/consumer/property/buildings';
const utf8Decoder = new TextDecoder('utf-8', { fatal: false });

function repairMojibake(value: string): string {
  if ([...value].some((char) => char.charCodeAt(0) > 255)) {
    return value;
  }
  const bytes = Uint8Array.from([...value].map((char) => char.charCodeAt(0)));
  const decoded = utf8Decoder.decode(bytes);
  return decoded.includes('�') ? value : decoded;
}

function repairStrings<T>(value: T): T {
  if (typeof value === 'string') {
    return repairMojibake(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => repairStrings(item)) as T;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entryValue]) => [key, repairStrings(entryValue)]),
    ) as T;
  }
  return value;
}

export class CityMobileClient {
  async fetchTokyoBuildings(page: number, limit = 10): Promise<CityMobileSearchResponse> {
    const response = await fetch(CITY_MOBILE_BUILDINGS_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        keyword: null,
        prefectureId: 13,
        wardNames: null,
        wards: null,
        lineId: null,
        stationNames: null,
        stations: null,
        maxRent: null,
        minRent: null,
        floorPlanGroups: [],
        hasPanoramaPhoto: false,
        maxArea: null,
        minArea: null,
        walkingTime: null,
        buildingAge: null,
        contractType: 0,
        facilities: [],
        features: [],
        isShowVacanciesOnly: true,
        order: 6,
        page,
        itemsDisplayedNumber: limit,
        propertyTypeId: [],
      }),
    });

    if (!response.ok) {
      throw new Error(`CityMobile API failed: ${response.status}`);
    }

    return repairStrings((await response.json()) as CityMobileSearchResponse);
  }
}
