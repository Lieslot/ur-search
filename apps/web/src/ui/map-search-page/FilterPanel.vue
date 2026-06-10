<script setup lang="ts">
import { computed } from 'vue';
import type { FilterOptions } from '@models/filterOptions';
import type { SearchFilters, SortKey } from '@models/search';

const props = defineProps<{
  filters: SearchFilters;
  sort: SortKey;
  options: FilterOptions;
  isLoading: boolean;
}>();

const emit = defineEmits<{
  filtersChange: [filters: SearchFilters];
  sortChange: [sort: SortKey];
}>();

const totalCostMin = computed({
  get: () => props.filters.minTotalMonthlyCost ?? '',
  set: (value) =>
    emit('filtersChange', {
      ...props.filters,
      minTotalMonthlyCost: value === '' ? undefined : Number(value),
    }),
});
const totalCostMax = computed({
  get: () => props.filters.maxTotalMonthlyCost ?? '',
  set: (value) =>
    emit('filtersChange', {
      ...props.filters,
      maxTotalMonthlyCost: value === '' ? undefined : Number(value),
    }),
});
const areaMin = computed({
  get: () => props.filters.minArea ?? '',
  set: (value) => emit('filtersChange', { ...props.filters, minArea: value === '' ? undefined : Number(value) }),
});
const areaMax = computed({
  get: () => props.filters.maxArea ?? '',
  set: (value) => emit('filtersChange', { ...props.filters, maxArea: value === '' ? undefined : Number(value) }),
});
const maxBuildingAge = computed({
  get: () => props.filters.maxBuildingAge ?? '',
  set: (value) =>
    emit('filtersChange', { ...props.filters, maxBuildingAge: value === '' ? undefined : Number(value) }),
});

function toggleFloorPlan(value: string) {
  const floorPlans = props.filters.floorPlans.includes(value)
    ? props.filters.floorPlans.filter((item) => item !== value)
    : [...props.filters.floorPlans, value];
  emit('filtersChange', { ...props.filters, floorPlans });
}
</script>

<template>
  <section class="filter-panel">
    <div class="filter-row">
      <label>
        정렬
        <select :value="sort" @change="emit('sortChange', ($event.target as HTMLSelectElement).value as SortKey)">
          <option v-for="option in options.sorts" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
      <span v-if="isLoading" class="loading-chip">검색 중</span>
    </div>

    <div class="filter-grid">
      <label>
        월 비용 하한
        <input v-model="totalCostMin" type="number" :step="options.totalMonthlyCostSteps.step" />
      </label>
      <label>
        월 비용 상한
        <input v-model="totalCostMax" type="number" :step="options.totalMonthlyCostSteps.step" />
      </label>
      <label>
        면적 하한
        <input v-model="areaMin" type="number" :step="options.areaSteps.step" />
      </label>
      <label>
        면적 상한
        <input v-model="areaMax" type="number" :step="options.areaSteps.step" />
      </label>
      <label>
        건물 연식
        <select v-model="maxBuildingAge">
          <option value="">전체</option>
          <option v-for="option in options.buildingAges" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
    </div>

    <div class="floor-plan-options">
      <button
        v-for="option in options.floorPlans"
        :key="option.value"
        type="button"
        :class="{ selected: filters.floorPlans.includes(option.value) }"
        @click="toggleFloorPlan(option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </section>
</template>
