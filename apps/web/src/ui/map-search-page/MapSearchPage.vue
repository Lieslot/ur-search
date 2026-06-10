<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useAdminController } from '@controllers/useAdminController';
import { useAuthController } from '@controllers/useAuthController';
import { useSearchController } from '@controllers/useSearchController';
import { useRoomListPresenter } from '@presenters/useRoomListPresenter';
import { useAdminStore } from '@stores/adminStore';
import { useSearchStore } from '@stores/searchStore';
import FilterPanel from './FilterPanel.vue';
import GoogleMapPane from './GoogleMapPane.vue';
import RoomList from './RoomList.vue';

const searchStore = useSearchStore();
const adminStore = useAdminStore();
const { center, zoom, markers, rooms, filters, sort, filterOptions, selectedBuildingId, isLoading, errorMessage } =
  storeToRefs(searchStore);
const { isTriggering } = storeToRefs(adminStore);
const searchController = useSearchController();
const adminController = useAdminController();
const authController = useAuthController();
const roomListPresenter = useRoomListPresenter(() => rooms.value);
const roomItems = roomListPresenter.items;

const selectedLabel = computed(() =>
  selectedBuildingId.value ? `선택 건물 ${selectedBuildingId.value}` : '현재 지도 영역',
);

onMounted(async () => {
  await searchController.initialize();
  await adminController.initialize();
});
</script>

<template>
  <div class="map-search-page">
    <header class="app-header">
      <div>
        <h1>UR Search</h1>
        <p>{{ selectedLabel }} · {{ rooms.length }} rooms</p>
      </div>
      <div class="header-actions">
        <button type="button" :disabled="isTriggering" @click="adminController.triggerSync">
          {{ isTriggering ? 'Syncing...' : 'Sync now' }}
        </button>
        <button type="button" @click="authController.logout">Logout</button>
      </div>
    </header>

    <section class="workspace">
      <GoogleMapPane
        :center="center"
        :zoom="zoom"
        :markers="markers"
        :selected-building-id="selectedBuildingId"
        @viewport-change="searchController.updateViewport"
        @marker-click="searchController.toggleBuilding"
      />
      <aside class="side-panel">
        <FilterPanel
          v-if="filterOptions"
          :filters="filters"
          :sort="sort"
          :options="filterOptions"
          :is-loading="isLoading"
          @filters-change="searchController.updateFilters"
          @sort-change="searchController.updateSort"
        />
        <p v-if="errorMessage" class="form-error">{{ errorMessage }}</p>
        <RoomList :items="roomItems" @open-room="searchController.openSource" />
      </aside>
    </section>
  </div>
</template>
