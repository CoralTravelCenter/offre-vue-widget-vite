import { computed, toValue, type MaybeRefOrGetter, type Ref } from "vue";
import type { OffreHotelRuntimeEntry, OffreViewMode } from "@/offre/types";

export function useOffreWidgetRuntimeState(params: {
  matchedHotelsSource: MaybeRefOrGetter<OffreHotelRuntimeEntry[]>;
  viewModeRef: Ref<OffreViewMode>;
}) {
  const matchedHotels = computed(() => toValue(params.matchedHotelsSource));

  const hotelRuntimeById = computed(() => {
    return matchedHotels.value.reduce<Map<string, OffreHotelRuntimeEntry>>((accumulator, hotel) => {
      accumulator.set(String(hotel.id), hotel);
      return accumulator;
    }, new Map<string, OffreHotelRuntimeEntry>());
  });

  const isListPageMode = computed(() => {
    return params.viewModeRef.value === "list";
  });

  return {
    hotelRuntimeById,
    isListPageMode
  };
}
