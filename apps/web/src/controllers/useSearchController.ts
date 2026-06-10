import { watch } from 'vue';
import type { SearchBounds, SearchFilters, SortKey } from '@models/search';
import { useSearchStore } from '@stores/searchStore';
import { loadPersistedSearchState, savePersistedSearchState } from '@local-states/usePersistedSearchState';

export function useSearchController() {
  const searchStore = useSearchStore();

  function restoreState() {
    const persisted = loadPersistedSearchState();
    searchStore.center = persisted.center;
    searchStore.zoom = persisted.zoom;
    searchStore.filters = persisted.filters;
    searchStore.sort = persisted.sort;
  }

  function startPersistence() {
    watch(
      () => ({
        center: searchStore.center,
        zoom: searchStore.zoom,
        filters: searchStore.filters,
        sort: searchStore.sort,
      }),
      (value) => savePersistedSearchState(value),
      { deep: true },
    );
  }

  async function initialize() {
    restoreState();
    startPersistence();
    await searchStore.loadFilterOptions();
  }

  async function updateViewport(center: { lat: number; lng: number }, zoom: number, bounds: SearchBounds) {
    searchStore.setViewport(center, zoom, bounds);
    await searchStore.search();
  }

  async function updateFilters(filters: SearchFilters) {
    searchStore.setFilters(filters);
    searchStore.clearSelectedBuilding();
    await searchStore.search();
  }

  async function updateSort(sort: SortKey) {
    searchStore.setSort(sort);
    await searchStore.search();
  }

  async function toggleBuilding(buildingId: number) {
    searchStore.toggleSelectedBuilding(buildingId);
    await searchStore.search();
  }

  function openSource(url: string) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return {
    initialize,
    updateViewport,
    updateFilters,
    updateSort,
    toggleBuilding,
    openSource,
  };
}
