import type { SearchFilters, SortKey } from '@models/search';
import { DEFAULT_SEARCH_STATE } from '@models/search';

const STORAGE_KEY = 'ur-search:view-state';

type PersistedSearchState = {
  center: { lat: number; lng: number };
  zoom: number;
  filters: SearchFilters;
  sort: SortKey;
};

export function loadPersistedSearchState(): PersistedSearchState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      center: DEFAULT_SEARCH_STATE.center,
      zoom: DEFAULT_SEARCH_STATE.zoom,
      filters: DEFAULT_SEARCH_STATE.filters,
      sort: DEFAULT_SEARCH_STATE.sort,
    };
  }

  try {
    return {
      ...DEFAULT_SEARCH_STATE,
      ...JSON.parse(raw),
    } as PersistedSearchState;
  } catch {
    return {
      center: DEFAULT_SEARCH_STATE.center,
      zoom: DEFAULT_SEARCH_STATE.zoom,
      filters: DEFAULT_SEARCH_STATE.filters,
      sort: DEFAULT_SEARCH_STATE.sort,
    };
  }
}

export function savePersistedSearchState(state: PersistedSearchState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
