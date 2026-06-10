import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { FilterOptions } from '@models/filterOptions';
import type { MapMarker, RoomSearchResult, SearchBounds, SearchFilters, SortKey } from '@models/search';
import { DEFAULT_SEARCH_STATE } from '@models/search';
import * as searchClient from '@clients/searchClient';

export const useSearchStore = defineStore('search', () => {
  const center = ref({ ...DEFAULT_SEARCH_STATE.center });
  const zoom = ref(DEFAULT_SEARCH_STATE.zoom);
  const bounds = ref<SearchBounds | null>(null);
  const filters = ref<SearchFilters>({ ...DEFAULT_SEARCH_STATE.filters });
  const sort = ref<SortKey>(DEFAULT_SEARCH_STATE.sort);
  const selectedBuildingId = ref<number | null>(null);
  const markers = ref<MapMarker[]>([]);
  const rooms = ref<RoomSearchResult[]>([]);
  const filterOptions = ref<FilterOptions | null>(null);
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);

  function setViewport(nextCenter: { lat: number; lng: number }, nextZoom: number, nextBounds: SearchBounds) {
    center.value = nextCenter;
    zoom.value = nextZoom;
    bounds.value = nextBounds;
  }

  function setFilters(nextFilters: SearchFilters) {
    filters.value = nextFilters;
  }

  function setSort(nextSort: SortKey) {
    sort.value = nextSort;
  }

  function toggleSelectedBuilding(buildingId: number) {
    selectedBuildingId.value = selectedBuildingId.value === buildingId ? null : buildingId;
  }

  function clearSelectedBuilding() {
    selectedBuildingId.value = null;
  }

  async function loadFilterOptions() {
    filterOptions.value = await searchClient.fetchFilterOptions();
  }

  async function search() {
    isLoading.value = true;
    errorMessage.value = null;
    try {
      const response = await searchClient.fetchMapSearch({
        center: center.value,
        zoom: zoom.value,
        bounds: bounds.value,
        filters: filters.value,
        sort: sort.value,
        selectedBuildingId: selectedBuildingId.value,
      });
      markers.value = response.markers;
      rooms.value = response.rooms;
    } catch (error) {
      errorMessage.value = '매물 검색에 실패했습니다.';
      throw error;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    center,
    zoom,
    bounds,
    filters,
    sort,
    selectedBuildingId,
    markers,
    rooms,
    filterOptions,
    isLoading,
    errorMessage,
    setViewport,
    setFilters,
    setSort,
    toggleSelectedBuilding,
    clearSelectedBuilding,
    loadFilterOptions,
    search,
  };
});
