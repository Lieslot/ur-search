<script setup lang="ts">
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import { onMounted, ref, watch } from 'vue';
import type { MapMarker, SearchBounds } from '@models/search';

const props = defineProps<{
  center: { lat: number; lng: number };
  zoom: number;
  markers: MapMarker[];
  selectedBuildingId: number | null;
}>();

const emit = defineEmits<{
  viewportChange: [center: { lat: number; lng: number }, zoom: number, bounds: SearchBounds];
  markerClick: [buildingId: number];
}>();

const mapElement = ref<HTMLElement | null>(null);
const message = ref<string | null>(null);
let map: google.maps.Map | null = null;
let clusterer: MarkerClusterer | null = null;
let renderedMarkers: google.maps.Marker[] = [];

function getBoundsPayload(): SearchBounds | null {
  const bounds = map?.getBounds();
  if (!bounds || !map) return null;
  const northEast = bounds.getNorthEast();
  const southWest = bounds.getSouthWest();
  return {
    north: northEast.lat(),
    east: northEast.lng(),
    south: southWest.lat(),
    west: southWest.lng(),
  };
}

function emitViewport() {
  if (!map) return;
  const bounds = getBoundsPayload();
  if (!bounds) return;
  const center = map.getCenter();
  emit(
    'viewportChange',
    {
      lat: center?.lat() ?? props.center.lat,
      lng: center?.lng() ?? props.center.lng,
    },
    map.getZoom() ?? props.zoom,
    bounds,
  );
}

function renderMarkers() {
  if (!map) return;
  renderedMarkers.forEach((marker) => marker.setMap(null));
  renderedMarkers = props.markers.map((marker) => {
    const googleMarker = new google.maps.Marker({
      position: { lat: marker.lat, lng: marker.lng },
      label: String(marker.vacantRoomCount),
      title: `${marker.vacantRoomCount} rooms`,
    });
    googleMarker.addListener('click', () => emit('markerClick', marker.buildingId));
    return googleMarker;
  });
  clusterer?.clearMarkers();
  clusterer = new MarkerClusterer({ map, markers: renderedMarkers });
}

async function loadGoogleMaps() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    message.value = 'Google Maps API key가 설정되면 지도가 표시됩니다.';
    return;
  }

  await new Promise<void>((resolve, reject) => {
    if (window.google?.maps) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google Maps load failed'));
    document.head.appendChild(script);
  });

  if (!mapElement.value) return;
  map = new google.maps.Map(mapElement.value, {
    center: props.center,
    zoom: props.zoom,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
  });
  map.addListener('idle', emitViewport);
  renderMarkers();
}

onMounted(() => {
  void loadGoogleMaps().catch(() => {
    message.value = 'Google Maps를 불러오지 못했습니다.';
  });
});

watch(
  () => props.markers,
  () => renderMarkers(),
  { deep: true },
);
</script>

<template>
  <section class="map-pane">
    <div ref="mapElement" class="map-canvas"></div>
    <div v-if="message" class="map-placeholder">{{ message }}</div>
  </section>
</template>
