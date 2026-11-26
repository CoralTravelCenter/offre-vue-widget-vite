import { describe, expect, it } from "vitest";
import { ref } from "vue";
import { useOffreWidgetRuntimeState } from "@/offre/composables/useOffreWidgetRuntimeState";
import type { OffreHotelRuntimeEntry, OffreViewMode } from "@/offre/types";

function createHotel(id: string): OffreHotelRuntimeEntry {
  return {
    id,
    onlyhotel: false,
    usps: [],
    timeframes: []
  };
}

describe("useOffreWidgetRuntimeState", () => {
  it("indexes hotels and tracks list mode when the view changes", () => {
    const matchedHotels = ref([createHotel("10"), createHotel("20")]);
    const viewMode = ref<OffreViewMode>("list");
    const state = useOffreWidgetRuntimeState({ matchedHotelsSource: matchedHotels, viewModeRef: viewMode });

    expect(state.hotelRuntimeById.value.get("20")).toBe(matchedHotels.value[1]);
    expect(state.isListPageMode.value).toBe(true);

    viewMode.value = "map";
    expect(state.isListPageMode.value).toBe(false);
  });
});
