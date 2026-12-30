import { computed, nextTick, ref, shallowRef, toValue, type MaybeRefOrGetter, watch } from "vue";
import type { OffreMapSearchPoint } from "@/offre/lib/offre-map";

export function useOffreMapSelection(params: {
  map: MaybeRefOrGetter<any>;
  desktop: MaybeRefOrGetter<boolean>;
  mapPointsByHotelId: MaybeRefOrGetter<Map<string, OffreMapSearchPoint>>;
  filteredMapPointsByHotelId: MaybeRefOrGetter<Map<string, OffreMapSearchPoint>>;
  filteredHotelIds: MaybeRefOrGetter<Set<string>>;
  setLastAutoLocationKey: (value: string) => void;
}) {
  const map = computed(() => toValue(params.map));
  const mapPointsByHotelId = computed(() => toValue(params.mapPointsByHotelId));
  const filteredMapPointsByHotelId = computed(() => toValue(params.filteredMapPointsByHotelId));
  const filteredHotelIds = computed(() => toValue(params.filteredHotelIds));

  const activeHotelId = ref<string | null>(null);
  const popupHotelId = ref<string | null>(null);

  const activeMapPoint = computed(() => {
    if (!popupHotelId.value) {
      return null;
    }

    return filteredMapPointsByHotelId.value.get(popupHotelId.value)
      ?? mapPointsByHotelId.value.get(popupHotelId.value)
      ?? null;
  });

  watch(filteredHotelIds, (nextHotelIds) => {
    if (activeHotelId.value && !nextHotelIds.has(activeHotelId.value)) {
      activeHotelId.value = null;
    }

    if (popupHotelId.value && !nextHotelIds.has(popupHotelId.value)) {
      popupHotelId.value = null;
    }
  });

  let selectionId = 0;
  type Cluster = { features: { properties?: { hotelId?: string } }[] };
  const clusters = shallowRef<Cluster[]>([]);
  const detachedHotelId = ref<string | null>(null);
  const clusterSettings = {
    onRender(next: Cluster[]) {
      clusters.value = next;
    }
  };

  function clusterFor(hotelId: string) {
    return clusters.value.find(({ features }) =>
      features.some(feature => feature.properties?.hotelId === hotelId)
    );
  }

  async function focusDesktop(point: OffreMapSearchPoint, id: number) {
    const target = map.value;
    const center = [point.longitude, point.latitude];
    let duration = 500;
    const maxZoom = target.zoomRange?.max ?? 21;
    while (true) {
      const cluster = clusterFor(point.hotelId);
      const zoom = target.zoom;
      const canSeparate = cluster?.features.some(feature => {
        const other = filteredMapPointsByHotelId.value.get(feature.properties?.hotelId ?? "");
        return other && (other.longitude !== point.longitude || other.latitude !== point.latitude);
      });
      const nextZoom = canSeparate ? Math.min(Math.floor(zoom) + 1, maxZoom) : zoom;
      // Off-screen hotels only appear in onRender after panning. A no-op move may emit nothing.
      await new Promise<void>(resolve => {
        const finish = () => {
          stop();
          clearTimeout(timeout);
          resolve();
        };
        const stop = watch(clusters, () => {
          if (id !== selectionId || (clusterFor(point.hotelId) && Math.abs(target.zoom - nextZoom) < 0.01)) {
            finish();
          }
        });
        const timeout = setTimeout(finish, duration + 400);
        target.setLocation({ center, ...(nextZoom > zoom ? { zoom: nextZoom } : {}), duration });
      });
      if (id !== selectionId || activeHotelId.value !== point.hotelId || map.value !== target || !toValue(params.desktop)) {
        return false;
      }
      const rendered = clusterFor(point.hotelId);
      if (!rendered || rendered.features.length === 1) return true;
      if (cluster && cluster.features.length > 1 && (nextZoom <= zoom || target.zoom <= zoom)) {
        // Coincident coordinates or the map's zoom limit require a separate marker.
        detachedHotelId.value = point.hotelId;
        return true;
      }
      duration = 200;
    }
  }

  async function selectPoint(hotelId: string, moveMap = true) {
    const point = filteredMapPointsByHotelId.value.get(hotelId)
      ?? mapPointsByHotelId.value.get(hotelId);

    if (!point) {
      return null;
    }

    const id = ++selectionId;
    activeHotelId.value = point.hotelId;
    popupHotelId.value = null;
    detachedHotelId.value = null;

    if (moveMap && map.value) {
      if (toValue(params.desktop)) {
        if (!await focusDesktop(point, id)) return;
      } else {
        params.setLastAutoLocationKey(`focus:${hotelId}`);
        map.value.setLocation({
          center: [point.longitude, point.latitude],
          zoom: 12,
          duration: 500
        });
      }
    }

    await nextTick();
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });

    if (id !== selectionId || activeHotelId.value !== hotelId) {
      return;
    }

    popupHotelId.value = hotelId;
  }

  function handleMarkerToggle(hotelId: string) {
    if (activeHotelId.value === hotelId) {
      popupHotelId.value = null;
      activeHotelId.value = null;
      return;
    }

    void selectPoint(hotelId, !toValue(params.desktop));
  }

  function closeOverlay() {
    popupHotelId.value = null;
    activeHotelId.value = null;
  }

  return {
    clusterSettings,
    detachedHotelId,
    activeHotelId,
    popupHotelId,
    activeMapPoint,
    selectPoint,
    handleMarkerToggle,
    closeOverlay
  };
}
