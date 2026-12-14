// @vitest-environment jsdom

import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { createApp, effectScope, nextTick, ref } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { B2COffer, B2CPriceSearchResult, B2CProduct } from "@/offre/api";
import { useHotelOfferQuery } from "@/offre/composables/useHotelOfferQuery";
import { useOffreMapHotelOffers } from "@/offre/composables/useOffreMapHotelOffers";
import type { NormalizedOffreWidgetOptions } from "@/offre/lib/payload";

const mocks = vi.hoisted(() => ({ hotelPriceSearchList: vi.fn() }));

vi.mock("@/offre/api", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/offre/api")>();

  return {
    ...original,
    hotelPriceSearchList: mocks.hotelPriceSearchList
  };
});

function createSearchOptions(): NormalizedOffreWidgetOptions {
  return {
    groupBy: "regions",
    chartersOnly: false,
    pricing: "default",
    theme: "default",
    timeframe: { fluid: ["P14D", "P115D"], monthly: true },
    nights: [7],
    regionsOrder: [],
    sortBy: "price",
    roomCriterias: [{
      passengers: [
        { age: 20, passengerType: 0 },
        { age: 20, passengerType: 0 }
      ]
    }]
  };
}

function createOffer(): B2COffer {
  return {
    checkInDate: "2026-06-10",
    stayNights: 7,
    price: { amount: 120000 },
    rooms: [{
      passengers: [
        { age: 20, passengerType: 0 },
        { age: 20, passengerType: 0 }
      ]
    }]
  };
}

function createProduct(id: string): B2CProduct {
  return {
    hotel: {
      id,
      name: `Hotel ${id}`,
      location: {
        id: `loc-${id}`,
        type: 7,
        name: `Location ${id}`
      }
    },
    offers: [createOffer()]
  };
}

describe("useOffreMapHotelOffers", () => {
  let queryClient: QueryClient;
  let scope: ReturnType<typeof effectScope>;

  beforeEach(() => {
    queryClient = new QueryClient();
    scope = effectScope();
    mocks.hotelPriceSearchList.mockReset();
  });

  afterEach(() => {
    scope.stop();
    queryClient.clear();
    sessionStorage.clear();
  });

  function runInApp<T>(setup: () => T) {
    const app = createApp({});
    app.use(VueQueryPlugin, { queryClient });
    return app.runWithContext(() => scope.run(setup)!);
  }

  function setup(params: Parameters<typeof useOffreMapHotelOffers>[0]) {
    return runInApp(() => useOffreMapHotelOffers(params));
  }

  function setupMapAndList() {
    const product = createProduct("101");
    const searchOptions = createSearchOptions();
    const listEnabled = ref(false);
    const map = setup({
      products: [product],
      searchOptions,
      requestedHotelIds: ["101"]
    });
    const list = runInApp(() => useHotelOfferQuery({
      hotelSource: product.hotel,
      packageOfferSource: product.offers?.[0] ?? null,
      searchOptionsSource: searchOptions,
      enabledSource: listEnabled
    }));
    return { map, list, listEnabled };
  }

  it.each(["map", "list"] as const)("shares one request and a fresh cache entry when %s opens first", async (first) => {
    let finishRequest!: (response: { result: B2CPriceSearchResult }) => void;
    const pending = new Promise<{ result: B2CPriceSearchResult }>((resolve) => {
      finishRequest = resolve;
    });
    mocks.hotelPriceSearchList.mockReturnValue(pending);
    const { map, list, listEnabled } = setupMapAndList();

    if (first === "map") {
      map.mapOfferMode.value = "hotel";
    } else {
      listEnabled.value = true;
    }
    await vi.waitFor(() => expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(1));

    map.mapOfferMode.value = "hotel";
    listEnabled.value = true;
    await vi.waitFor(() => {
      expect(map.loadingHotelIds.value.has("101")).toBe(true);
      expect(list.hotelOfferQuery.isFetching.value).toBe(true);
    });
    expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(1);

    finishRequest({ result: { topProducts: [{ offers: [createOffer()] }] } });
    await vi.waitFor(() => {
      expect(map.hotelOffersByHotelId.value.get("101")).toEqual(createOffer());
      expect(list.hotelOffer.value).toEqual(createOffer());
    });

    map.mapOfferMode.value = "package";
    listEnabled.value = false;
    await nextTick();
    expect(map.hotelOffersByHotelId.value.size).toBe(0);
    expect(list.hotelOffer.value).toBeNull();

    map.mapOfferMode.value = "hotel";
    listEnabled.value = true;
    await vi.waitFor(() => {
      expect(map.hotelOffersByHotelId.value.get("101")).toEqual(createOffer());
      expect(list.hotelOffer.value).toEqual(createOffer());
    });
    expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(1);
  });

  it.each(["map", "list"])("restores a %s offer in the other view with a new query client", async firstView => {
    mocks.hotelPriceSearchList.mockResolvedValue({
      result: { products: [{ offers: [createOffer()] }] }
    });
    const first = setupMapAndList();
    if (firstView === "map") first.map.mapOfferMode.value = "hotel";
    else first.listEnabled.value = true;
    await vi.waitFor(() => {
      expect(firstView === "map" ? first.map.hotelOffersByHotelId.value.get("101") : first.list.hotelOffer.value).toEqual(createOffer());
      expect(Object.keys(sessionStorage)).toEqual([
        expect.stringContaining("offre-widget:hotel-offer")
      ]);
    });

    scope.stop();
    queryClient.clear();
    queryClient = new QueryClient();
    scope = effectScope();
    const restored = setupMapAndList();
    if (firstView === "map") {
      restored.listEnabled.value = true;
      await vi.waitFor(() => expect(restored.list.hotelOffer.value).toEqual(createOffer()));
    } else {
      restored.map.mapOfferMode.value = "hotel";
      await vi.waitFor(() => expect(restored.map.hotelOffersByHotelId.value.get("101")).toEqual(createOffer()));
    }
    expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(1);
  });

  it.each(["map", "list"] as const)("aborts only after both views release the query, with %s closing first", async (first) => {
    let requestSignal: AbortSignal | undefined;
    mocks.hotelPriceSearchList.mockImplementation((_criteria, { signal }) => {
      requestSignal = signal;
      return new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    });
    const { map, list, listEnabled } = setupMapAndList();
    listEnabled.value = true;
    map.mapOfferMode.value = "hotel";
    await vi.waitFor(() => {
      expect(list.hotelOfferQuery.isFetching.value).toBe(true);
      expect(map.loadingHotelIds.value.has("101")).toBe(true);
    });
    expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(1);

    if (first === "map") {
      map.mapOfferMode.value = "package";
    } else {
      listEnabled.value = false;
    }
    await vi.waitFor(() => {
      expect(list.hotelOfferQuery.isFetching.value).toBe(first === "map");
      expect(map.loadingHotelIds.value.has("101")).toBe(first === "list");
    });
    expect(requestSignal?.aborted).toBe(false);

    listEnabled.value = false;
    map.mapOfferMode.value = "package";
    await vi.waitFor(() => expect(requestSignal?.aborted).toBe(true));
  });

  it("stays idle in package mode even when hotel IDs are supplied", async () => {
    const state = setup({
      products: [createProduct("101")],
      searchOptions: createSearchOptions(),
      requestedHotelIds: ["101"]
    });

    await nextTick();
    expect(state.mapOfferMode.value).toBe("package");
    expect(state.hotelOffersByHotelId.value.size).toBe(0);
    expect(state.loadingHotelIds.value.size).toBe(0);
    expect(state.mapOfferLoading.value).toBe(false);
    expect(mocks.hotelPriceSearchList).not.toHaveBeenCalled();
  });

  it("reads top products and distinguishes an empty response from a failed request", async () => {
    mocks.hotelPriceSearchList.mockImplementation(async ({ arrivalLocations }) => {
      const hotelLocationId = arrivalLocations[0].id;
      if (hotelLocationId === "loc-202") {
        throw new Error("network");
      }
      const topProducts = hotelLocationId === "loc-101" ? [{ offers: [createOffer()] }] : [];
      return { result: { products: [], topProducts } };
    });
    const state = setup({
      products: ["101", "202", "303"].map(createProduct),
      searchOptions: createSearchOptions(),
      requestedHotelIds: ["202", "101", "303"]
    });

    state.mapOfferMode.value = "hotel";
    await vi.waitFor(() => {
      expect(state.hotelOffersByHotelId.value.get("101")).toEqual(createOffer());
      expect(state.hotelOffersByHotelId.value.get("303")).toBeNull();
      expect(state.hotelOffersByHotelId.value.has("202")).toBe(false);
      expect(state.mapOfferLoading.value).toBe(false);
    });
    const requestedLocations = mocks.hotelPriceSearchList.mock.calls.map(([criteria]) => {
      return criteria.arrivalLocations[0].id;
    });
    expect(requestedLocations.sort()).toEqual(["loc-101", "loc-202", "loc-303"]);
  });

  it("resolves hotels without search criteria without sending a request", async () => {
    const state = setup({
      products: [{ hotel: { id: "101", name: "Hotel 101" }, offers: [] }],
      searchOptions: createSearchOptions(),
      requestedHotelIds: ["101"]
    });

    state.mapOfferMode.value = "hotel";
    await nextTick();

    expect(mocks.hotelPriceSearchList).not.toHaveBeenCalled();
    expect(state.mapOfferLoading.value).toBe(false);
    expect(state.hotelOffersByHotelId.value.get("101")).toBeNull();
  });

  it("ignores a late price for the previous guests in both views", async () => {
    let finishOld!: (response: { result: B2CPriceSearchResult }) => void;
    const oldRequest = new Promise<{ result: B2CPriceSearchResult }>(resolve => { finishOld = resolve; });
    const updatedOffer = { ...createOffer(), price: { amount: 150000 } };
    mocks.hotelPriceSearchList.mockReturnValueOnce(oldRequest)
      .mockResolvedValue({ result: { products: [{ offers: [updatedOffer] }] } });

    const product = createProduct("101");
    const options = ref(createSearchOptions());
    const map = setup({ products: [product], searchOptions: options, requestedHotelIds: ["101"] });
    const list = runInApp(() => useHotelOfferQuery({
      hotelSource: product.hotel,
      packageOfferSource: product.offers![0],
      searchOptionsSource: options,
      enabledSource: true
    }));
    map.mapOfferMode.value = "hotel";
    await vi.waitFor(() => expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(1));
    options.value.roomCriterias![0].passengers.push({ age: 7, passengerType: 1 });
    await vi.waitFor(() => {
      expect(list.hotelOffer.value).toEqual(updatedOffer);
      expect(map.hotelOffersByHotelId.value.get("101")).toEqual(updatedOffer);
    });
    finishOld({ result: { products: [{ offers: [createOffer()] }] } });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(list.hotelOffer.value).toEqual(updatedOffer);
    expect(map.hotelOffersByHotelId.value.get("101")).toEqual(updatedOffer);
    expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(2);
  });

  it("keeps overlapping requests and aborts only the unobserved hotels", async () => {
    const requestedHotelIds = ref(["101", "202"]);
    const requestSignals = new Map<string, AbortSignal>();
    mocks.hotelPriceSearchList.mockImplementation(({ arrivalLocations }, { signal }) => {
      requestSignals.set(arrivalLocations[0].id, signal);
      return new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    });
    const state = setup({
      products: ["101", "202", "303"].map(createProduct),
      searchOptions: createSearchOptions(),
      requestedHotelIds
    });

    state.mapOfferMode.value = "hotel";
    await vi.waitFor(() => expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(2));

    requestedHotelIds.value = ["202", "303"];
    await vi.waitFor(() => {
      expect(mocks.hotelPriceSearchList).toHaveBeenCalledTimes(3);
      expect(requestSignals.get("loc-101")?.aborted).toBe(true);
      expect(requestSignals.get("loc-202")?.aborted).toBe(false);
      expect(requestSignals.get("loc-303")?.aborted).toBe(false);
      expect(state.loadingHotelIds.value).toEqual(new Set(["202", "303"]));
    });

    state.mapOfferMode.value = "package";
    await vi.waitFor(() => {
      expect(requestSignals.get("loc-202")?.aborted).toBe(true);
      expect(requestSignals.get("loc-303")?.aborted).toBe(true);
      expect(state.mapOfferLoading.value).toBe(false);
    });
  });
});
