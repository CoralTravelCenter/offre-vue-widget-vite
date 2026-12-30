// @vitest-environment jsdom

import { effectScope, nextTick, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { useOffreWidgetLayoutState } from "@/offre/composables/useOffreWidgetLayoutState";

describe("useOffreWidgetLayoutState", () => {
  it.each([
    ["", 16, 81],
    ["?mv=true", 76, 76]
  ] as const)("tracks header changes for %s", async (query, initial, pinned) => {
    const scope = effectScope();
    const header = document.createElement("div");
    header.className = "header-mobile-container";
    header.style.position = "fixed";
    vi.spyOn(header, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 390, 65));
    history.replaceState(null, "", "/" + query);
    try {
      const state = scope.run(() => useOffreWidgetLayoutState({
        viewModeRef: ref<"list" | "map">("list"),
        activeRegionIdSource: ref("hurghada"),
        selectedDepartureIdSource: ref("msk"),
        selectedTimeframeSource: ref("may")
      }))!;
      const top = () => state.navigationFixedOptions.value.top;
      expect(top()).toBe(initial);
      document.body.append(header);
      window.dispatchEvent(new Event("resize"));
      expect(top()).toBe(pinned);
      await nextTick();
      header.style.visibility = "hidden";
      await nextTick();
      expect(top()).toBe(initial);
    } finally {
      scope.stop();
      header.remove();
      history.replaceState(null, "", "/");
    }
  });

  it("builds map view key and activates map mode lazily", async () => {
    const viewMode = ref<"list" | "map">("list");
    const activeRegionId = ref("hurghada");
    const selectedDepartureId = ref("msk");
    const selectedTimeframe = ref("may");

    const state = useOffreWidgetLayoutState({
      viewModeRef: viewMode,
      activeRegionIdSource: activeRegionId,
      selectedDepartureIdSource: selectedDepartureId,
      selectedTimeframeSource: selectedTimeframe
    });

    expect(state.hasActivatedMapView.value).toBe(false);
    expect(state.mapViewKey.value).toBe("hurghada|msk|may");
    expect(state.navigationFixedOptions.value.top).toBe(16);

    viewMode.value = "map";
    await nextTick();

    expect(state.hasActivatedMapView.value).toBe(true);
  });

  it("updates floating state through the fixed callback", () => {
    const state = useOffreWidgetLayoutState({
      viewModeRef: ref<"list" | "map">("list"),
      activeRegionIdSource: ref("hurghada"),
      selectedDepartureIdSource: ref("msk"),
      selectedTimeframeSource: ref("may")
    });

    state.navigationFixedOptions.value.onStick({ fixed: true });
    expect(state.navigationFloating.value).toBe(true);
  });
});
