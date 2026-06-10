import type { FilterOptions } from '@models/filterOptions';
import type { MapSearchResponse, SearchState } from '@models/search';
import { requestJson } from './httpClient';

function appendNumber(params: URLSearchParams, key: string, value: number | undefined) {
  if (value !== undefined) params.set(key, String(value));
}

export function fetchMapSearch(state: SearchState): Promise<MapSearchResponse> {
  if (!state.bounds) {
    return Promise.resolve({ markers: [], rooms: [] });
  }

  const params = new URLSearchParams();
  params.set('north', String(state.bounds.north));
  params.set('south', String(state.bounds.south));
  params.set('east', String(state.bounds.east));
  params.set('west', String(state.bounds.west));
  params.set('sort', state.sort);
  appendNumber(params, 'minTotalMonthlyCost', state.filters.minTotalMonthlyCost);
  appendNumber(params, 'maxTotalMonthlyCost', state.filters.maxTotalMonthlyCost);
  appendNumber(params, 'minArea', state.filters.minArea);
  appendNumber(params, 'maxArea', state.filters.maxArea);
  appendNumber(params, 'maxBuildingAge', state.filters.maxBuildingAge);
  if (state.filters.floorPlans.length > 0) {
    params.set('floorPlans', state.filters.floorPlans.join(','));
  }
  if (state.selectedBuildingId) {
    params.set('selectedBuildingId', String(state.selectedBuildingId));
  }

  return requestJson<MapSearchResponse>(`/api/map-search?${params.toString()}`);
}

export function fetchFilterOptions(): Promise<FilterOptions> {
  return requestJson<FilterOptions>('/api/filter-options');
}
