import { computed, ref, nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useOffreMapSelection } from "@/offre/composables/useOffreMapSelection";
import type { OffreMapSearchPoint } from "@/offre/lib/offre-map";

function createPoint(hotelId: string): OffreMapSearchPoint {
  return {
    key: hotelId,
    hotelId,
    hotelName: `Hotel ${hotelId}`,
    locationLabel: "Hurghada",
    imageUrl: "",
    latitude: 27.2,
    longitude: 33.8,
    packageOffer: null,
    isFamilyClub: false,
    isEliteHotel: false,
    effectiveOffer: null,
    isLoadingPrice: false,
    hasNoHotelOffer: false,
    currentPriceValue: 0,
    currentPriceLabel: "",
    priceSuffix: "",
    offerHref: ""
  };
}

describe("useOffreMapSelection", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it("resolves active map point from popup hotel id", async () => {
    const point = createPoint("10");
    const filteredHotelIds = ref(new Set(["10"]));
    const lastAutoLocationKey = ref("");
    const selection = useOffreMapSelection({
      desktop: true,
      map: ref(null),
      mapPointsByHotelId: computed(() => new Map([["10", point]])),
      filteredMapPointsByHotelId: computed(() => new Map([["10", point]])),
      filteredHotelIds,
      setLastAutoLocationKey(value) {
        lastAutoLocationKey.value = value;
      }
    });

    selection.activeHotelId.value = "10";
    selection.popupHotelId.value = "10";

    expect(selection.activeMapPoint.value).toBe(point);
  });

  it("clears active and popup hotel ids when filtered ids no longer contain them", async () => {
    const point = createPoint("10");
    const filteredHotelIds = ref(new Set(["10"]));
    const lastAutoLocationKey = ref("");
    const selection = useOffreMapSelection({
      desktop: true,
      map: ref(null),
      mapPointsByHotelId: computed(() => new Map([["10", point]])),
      filteredMapPointsByHotelId: computed(() => new Map([["10", point]])),
      filteredHotelIds,
      setLastAutoLocationKey(value) {
        lastAutoLocationKey.value = value;
      }
    });

    selection.activeHotelId.value = "10";
    selection.popupHotelId.value = "10";
    filteredHotelIds.value = new Set();

    await nextTick();

    expect(selection.activeHotelId.value).toBeNull();
    expect(selection.popupHotelId.value).toBeNull();
  });

  it("opens from a desktop marker without moving the map and preserves zoom for an individual sidebar result", async () => {
    const point = createPoint("10");
    const setLocation = vi.fn();
    const filteredHotelIds = ref(new Set(["10"]));
    const lastAutoLocationKey = ref("");
    const selection = useOffreMapSelection({
      desktop: true,
      map: ref({ setLocation }),
      mapPointsByHotelId: computed(() => new Map([["10", point]])),
      filteredMapPointsByHotelId: computed(() => new Map([["10", point]])),
      filteredHotelIds,
      setLastAutoLocationKey(value) {
        lastAutoLocationKey.value = value;
      }
    });

    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 1; });
    selection.handleMarkerToggle("10");
    await vi.waitFor(() => expect(selection.activeMapPoint.value).toBe(point));
    expect(setLocation).not.toHaveBeenCalled();

    selection.handleMarkerToggle("10");
    expect(selection.activeMapPoint.value).toBeNull();

    await selection.selectPoint("10");

    expect(selection.activeHotelId.value).toBe("10");
    expect(lastAutoLocationKey.value).toBe("");
    expect(setLocation).toHaveBeenCalledWith({
      center: [point.longitude, point.latitude],
      duration: 500
    });
  });

  function setupMap(desktop = true) {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => callback(0));
    const first = createPoint("10");
    const second = { ...createPoint("20"), longitude: 33.801 };
    const points = new Map([["10", first], ["20", second]]);
    const map = { zoom: 9, zoomRange: { max: 21 }, setLocation: vi.fn() };
    const selection = useOffreMapSelection({
      desktop, map, mapPointsByHotelId: points, filteredMapPointsByHotelId: points,
      filteredHotelIds: new Set(points.keys()), setLastAutoLocationKey: vi.fn()
    });
    function render(...ids: string[]) {
      selection.clusterSettings.onRender([{ features: ids.map(hotelId => ({ properties: { hotelId } })) }]);
    }
    return { selection, map, render, first, second };
  }

  it("waits for the selected marker to leave its cluster before opening", async () => {
    const { selection, map, render } = setupMap();
    render("10", "20");
    const pending = selection.selectPoint("10");
    expect(map.setLocation).toHaveBeenCalledWith(expect.objectContaining({ zoom: 10 }));
    map.zoom = 10;
    render("10", "20");
    await vi.advanceTimersByTimeAsync(0);
    expect(selection.activeMapPoint.value).toBeNull();
    expect(map.setLocation).toHaveBeenLastCalledWith(expect.objectContaining({ zoom: 11 }));
    map.zoom = 11;
    render("10");
    await pending;
    expect(selection.activeMapPoint.value?.hotelId).toBe("10");
    expect(selection.detachedHotelId.value).toBeNull();
  });

  it.each(["coincident", "max zoom"])("isolates a marker after panning to an offscreen cluster (%s)", async reason => {
    const { selection, map, render, first, second } = setupMap();
    if (reason === "coincident") second.longitude = first.longitude;
    else map.zoom = map.zoomRange.max;
    const pending = selection.selectPoint("10");
    await vi.advanceTimersByTimeAsync(550);
    expect(selection.activeMapPoint.value).toBeNull();
    render("10", "20");
    await vi.advanceTimersByTimeAsync(1000);
    await pending;
    expect(selection.detachedHotelId.value).toBe("10");
    expect(selection.activeMapPoint.value?.hotelId).toBe("10");
    expect(map.setLocation.mock.calls.every(([location]) => !("zoom" in location))).toBe(true);
  });

  it("ignores stale renders after selecting another hotel", async () => {
    const { selection, render } = setupMap();
    render("10", "20");
    const first = selection.selectPoint("10");
    const second = selection.selectPoint("20");
    await vi.advanceTimersByTimeAsync(1000);
    await Promise.all([first, second]);
    expect(selection.activeMapPoint.value?.hotelId).toBe("20");
  });

  it("opens and closes a mobile marker without changing center or zoom", async () => {
    const { selection, map } = setupMap(false);
    selection.handleMarkerToggle("10");
    await vi.advanceTimersByTimeAsync(0);
    expect(selection.activeMapPoint.value?.hotelId).toBe("10");
    expect(map.setLocation).not.toHaveBeenCalled();
    selection.closeOverlay();
    expect(selection.activeMapPoint.value).toBeNull();
    expect(map.setLocation).not.toHaveBeenCalled();
  });
});
