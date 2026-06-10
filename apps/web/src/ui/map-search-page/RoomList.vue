<script setup lang="ts">
defineProps<{
  items: Array<{
    key: string;
    title: string;
    costLabel: string;
    rentLabel: string;
    floorPlanLabel: string;
    addressLabel: string;
    accessLabel: string;
    builtYearLabel: string;
    sourceUrl: string;
  }>;
}>();

const emit = defineEmits<{
  openRoom: [url: string];
}>();
</script>

<template>
  <section class="room-list">
    <button v-for="item in items" :key="item.key" type="button" class="room-card" @click="emit('openRoom', item.sourceUrl)">
      <span class="room-title">{{ item.title }}</span>
      <strong>{{ item.costLabel }}</strong>
      <span>{{ item.rentLabel }}</span>
      <span>{{ item.floorPlanLabel }}</span>
      <span>{{ item.accessLabel }}</span>
      <span>{{ item.addressLabel }}</span>
      <span>{{ item.builtYearLabel }}</span>
    </button>
    <p v-if="items.length === 0" class="empty-state">현재 지도 영역에 표시할 공실이 없습니다.</p>
  </section>
</template>
