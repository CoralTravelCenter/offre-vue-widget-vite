import { ref, toValue } from "vue";
import { describe, expect, it, vi } from "vitest";
import { useOffreProductsDataState } from "@/offre/composables/useOffreProductsDataState";
import type { useOffreProductsCacheController } from "@/offre/composables/useOffreProductsCacheState";
import type { useOffreProductsQuery } from "@/offre/composables/useOffreProductsQuery";

const mocks = vi.hoisted(() => {
  function manualRef<T>(initial: T) {
    let current = initial;

    return {
      __v_isRef: true as const,
      get value() {
        return current;
      },
      set value(next: T) {
        current = next;
      }
    };
  }

  return {
    manualRef,
    cacheParams: null as unknown,
    connectedQueryState: null as unknown,
    queryParams: null as unknown,
    shouldFetchRegionProducts: manualRef(true),
    regionProductsSource: manualRef([]),
    mapProductsSource: manualRef([]),
    productReferenceSource: manualRef({}),
    effectiveRequestState: manualRef("idle"),
    effectiveProductsError: manualRef(false),
    effectiveNoMatchedProducts: manualRef(false),
    productsList: manualRef([{ hotel: { id: "101" } }]),
    productReference: manualRef({ meals: { ai: { name: "AI" } } }),
    requestState: manualRef("success"),
    productsError: manualRef(false),
    noMatchedProducts: manualRef(false),
    queriedHotelIds: manualRef(["101"]),
    productsDataUpdatedAt: manualRef(1),
    productsFetching: manualRef(false),
    productsPartial: manualRef(false),
    productsInitialLoading: manualRef(false),
    productsRefetching: manualRef(false)
  };
});

vi.mock("@/offre/composables/useOffreProductsCacheState", () => ({
  useOffreProductsCacheController: (params: unknown) => {
    mocks.cacheParams = params;

    return {
      shouldFetchRegionProducts: mocks.shouldFetchRegionProducts,
      connectQueryState: (queryState: unknown) => {
        mocks.connectedQueryState = queryState;

        return {
          regionProductsSource: mocks.regionProductsSource,
          mapProductsSource: mocks.mapProductsSource,
          productReferenceSource: mocks.productReferenceSource,
          effectiveRequestState: mocks.effectiveRequestState,
          effectiveProductsError: mocks.effectiveProductsError,
          effectiveNoMatchedProducts: mocks.effectiveNoMatchedProducts,
          shouldFetchRegionProducts: mocks.shouldFetchRegionProducts,
          hasBootstrappedActiveRegion: mocks.manualRef(false)
        };
      }
    };
  }
}));

vi.mock("@/offre/composables/useOffreProductsQuery", () => ({
  useOffreProductsQuery: (params: unknown) => {
    mocks.queryParams = params;

    return {
      productsQuery: {},
      refetchProducts: vi.fn(),
      productsList: mocks.productsList,
      productReference: mocks.productReference,
      requestState: mocks.requestState,
      productsError: mocks.productsError,
      noMatchedProducts: mocks.noMatchedProducts,
      queriedHotelIds: mocks.queriedHotelIds,
      productsDataUpdatedAt: mocks.productsDataUpdatedAt,
      productsFetching: mocks.productsFetching,
      productsPartial: mocks.productsPartial,
      productsInitialLoading: mocks.productsInitialLoading,
      productsRefetching: mocks.productsRefetching
    };
  }
}));

describe("useOffreProductsDataState", () => {
  it("connects cache enabled state to products query and exposes query data to cache sources", () => {
    const widgetVisible = ref(true);
    const currentPage = ref(1);
    const isListPageMode = ref(true);
    const hotels = ["101", "202", "303"].map((id) => ({ id, onlyhotel: false, usps: [], timeframes: [] }));
    const state = useOffreProductsDataState({
      activeRegionIdSource: ref("region-a"),
      matchedHotelsSource: hotels,
      enabledSource: widgetVisible,
      optionsSource: ref({
        groupBy: "regions",
        chartersOnly: false,
        pricing: "default",
        theme: "default",
        timeframe: { fluid: ["P14D", "P115D"], monthly: true },
        nights: [7],
        regionsOrder: [],
        sortBy: "price"
      }),
      hotelInfoByIdSource: ref(new Map()),
      selectedTimeframeSource: ref("June"),
      selectedDepartureSource: ref(null),
      hotelOrderByIdSource: ref(new Map([["101", 0]])),
      currentPageSource: currentPage,
      pageSize: 2,
      serverPageModeSource: isListPageMode,
      resetSignalSource: ref(0)
    });

    const queryParams = mocks.queryParams as Parameters<typeof useOffreProductsQuery>[0];
    const cacheParams = mocks.cacheParams as Parameters<typeof useOffreProductsCacheController>[0];
    const connectedQueryState = mocks.connectedQueryState as {
      productsListSource: unknown;
      productReferenceSource: unknown;
      requestStateSource: unknown;
      queriedHotelIdsSource: unknown;
      productsDataUpdatedAtSource: unknown;
    };

    expect(toValue(queryParams.enabledSource)).toBe(true);
    expect(connectedQueryState.productsListSource).toBe(mocks.productsList);
    expect(connectedQueryState.productReferenceSource).toBe(mocks.productReference);
    expect(connectedQueryState.requestStateSource).toBe(mocks.requestState);
    expect(connectedQueryState.queriedHotelIdsSource).toBe(mocks.queriedHotelIds);
    expect(connectedQueryState.productsDataUpdatedAtSource).toBe(mocks.productsDataUpdatedAt);
    expect(state.productsList.value).toEqual([{ hotel: { id: "101" } }]);
    expect(state.shouldFetchRegionProducts.value).toBe(true);

    const expectCandidates = (ids: string[]) => {
      const candidates = toValue(queryParams.queryModeSource).effectiveHotels;
      expect(candidates.map((hotel) => hotel.id)).toEqual(ids);
      expect(toValue(cacheParams.visibleMatchedHotelsSource)).toBe(candidates);
    };
    expectCandidates(["101", "202"]);

    currentPage.value = 2;
    expectCandidates(["101", "202", "303"]);

    currentPage.value = 1;
    isListPageMode.value = false;
    expectCandidates(["101", "202", "303"]);

    widgetVisible.value = false;
    expect(toValue(queryParams.enabledSource)).toBe(false);
  });
});
