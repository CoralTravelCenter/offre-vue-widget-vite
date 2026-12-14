// @vitest-environment jsdom

import { onlineManager, QueryObserver, type QueryObserverOptions } from "@tanstack/vue-query";
import { createWidgetQueryClient } from "@/app/create-widget-query-client";
import { computed, ref } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useOffreProductsQuery } from "@/offre/composables/useOffreProductsQuery";
import { resolveProductsQueryMode } from "@/offre/composables/useOffreProductsQuery.helpers";
import type { OffreHotelRuntimeEntry } from "@/offre/types";
import type { B2CPriceSearchResult, OffreProductsBatchResult } from "@/offre/api";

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
    queryOptions: null as unknown,
    descriptorsArgs: null as unknown,
    data: manualRef<OffreProductsBatchResult | undefined>(undefined),
    isPending: manualRef(false),
    isError: manualRef(false),
    isFetching: manualRef(false),
    isRefetching: manualRef(false),
    groupFirstTwoHotels: false,
    packagePriceSearchList: vi.fn(),
    hotelPriceSearchList: vi.fn()
  };
});

vi.mock("@tanstack/vue-query", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/vue-query")>(),
  keepPreviousData: Symbol("keepPreviousData"),
  useQuery: (options: unknown) => {
    mocks.queryOptions = options;

    return {
      data: mocks.data,
      isPending: mocks.isPending,
      isError: mocks.isError,
      isFetching: mocks.isFetching,
      isRefetching: mocks.isRefetching
    };
  }
}));

vi.mock("@/offre/api", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/offre/api")>();

  return {
    ...original,
    packagePriceSearchList: mocks.packagePriceSearchList,
    hotelPriceSearchList: mocks.hotelPriceSearchList
  };
});

vi.mock("@/offre/lib/search-criterias", () => ({
  buildOffreProductQueries: (params: { hotels: Array<{ id: string | number }> }) => {
    mocks.descriptorsArgs = params;

    const groups = mocks.groupFirstTwoHotels
      ? [params.hotels.slice(0, 2), ...params.hotels.slice(2).map(hotel => [hotel])]
      : params.hotels.map((hotel) => [hotel]);

    return groups.map((hotels) => ({
      onlyhotel: false,
      hotels: hotels.map((hotel) => ({
        hotelId: String(hotel.id),
        arrivalLocation: { id: String(hotel.id), type: 7 }
      })),
      searchCriterias: {
        datePickerMode: 0,
        roomCriterias: [{ passengers: [{ age: 20, passengerType: 0 }] }],
        reservationType: 1,
        imageSizes: [4, 7],
        beginDates: ["2026-06-01", "2026-06-30"],
        nights: [{ value: 7 }],
        departureLocations: [{ id: "2671-5", type: 5, name: "Москва" }],
        arrivalLocations: hotels.map((hotel) => ({ id: String(hotel.id), type: 7 })),
        paging: { pageNumber: 1, pageSize: hotels.length, sortType: 0 },
        flightType: 2,
        additionalFilters: []
      }
    }));
  }
}));

function createHotel(id: string): OffreHotelRuntimeEntry {
  return {
    id,
    onlyhotel: false,
    usps: [],
    timeframes: [{
      key: "jun",
      searchFields: {
        beginDates: ["2026-06-01", "2026-06-30"],
        nights: [7]
      }
    }]
  };
}

function createQueryState() {
  const hotels = ref([
    createHotel("101"),
    createHotel("202"),
    createHotel("303")
  ]);

  const currentPage = ref(1);
  const pageSize = ref(mocks.groupFirstTwoHotels ? 3 : 2);
  const enabled = ref(true);

  const state = useOffreProductsQuery({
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
    queryModeSource: computed(() => resolveProductsQueryMode({
      hotels: hotels.value,
      currentPage: currentPage.value,
      pageSize: pageSize.value,
      serverPageMode: true
    })),
    hotelInfoByIdSource: ref(new Map()),
    selectedTimeframeSource: ref("June"),
    selectedDepartureSource: ref({
      id: "2671-5",
      type: 5,
      name: "Москва"
    }),
    hotelOrderByIdSource: ref(new Map([
      ["101", 0],
      ["202", 1],
      ["303", 2]
    ])),
    enabledSource: enabled
  });

  return {
    state,
    hotels,
    currentPage,
    pageSize,
    enabled
  };
}

describe("useOffreProductsQuery", () => {
  beforeEach(() => {
    mocks.queryOptions = null;
    mocks.descriptorsArgs = null;
    mocks.data.value = undefined;
    mocks.isPending.value = false;
    mocks.isError.value = false;
    mocks.isFetching.value = false;
    mocks.isRefetching.value = false;
    mocks.groupFirstTwoHotels = false;
    mocks.packagePriceSearchList.mockReset();
    mocks.hotelPriceSearchList.mockReset();
  });

  it("limits queried hotels in server page mode and wires query enablement", () => {
    const { state, enabled } = createQueryState();
    const queryOptions = mocks.queryOptions as {
      enabled: { value: boolean };
      queryKey: { value: unknown };
    };

    expect(queryOptions.enabled.value).toBe(true);
    expect((mocks.descriptorsArgs as { hotels: Array<{ id: string }> }).hotels.map((hotel) => hotel.id)).toEqual([
      "101",
      "202"
    ]);
    expect(state.queriedHotelIds.value).toEqual(["101", "202"]);
    expect(queryOptions.queryKey.value).toBeTruthy();

    enabled.value = false;

    expect(queryOptions.enabled.value).toBe(false);
    expect(state.requestState.value).toBe("idle");
  });

  it("exposes loading state before data arrives", () => {
    mocks.data.value = undefined;
    mocks.isPending.value = true;
    mocks.isError.value = false;
    mocks.isFetching.value = true;
    mocks.isRefetching.value = false;

    const { state } = createQueryState();

    expect(state.productsInitialLoading.value).toBe(true);
    expect(state.requestState.value).toBe("loading");
    expect(state.productsFetching.value).toBe(true);
    expect(state.noMatchedProducts.value).toBe(false);
  });

  it("derives partial state without misclassifying it as no-match", () => {
    mocks.isPending.value = false;
    mocks.isFetching.value = false;
    mocks.isRefetching.value = true;
    mocks.isError.value = false;
    mocks.data.value = {
      payload: {
        products: [],
        reference: {}
      },
      meta: {
        requestState: "partial",
        failedQueries: 1,
        queryCount: 2
      }
    };

    const { state } = createQueryState();

    expect(state.requestState.value).toBe("partial");
    expect(state.productsPartial.value).toBe(true);
    expect(state.noMatchedProducts.value).toBe(false);
    expect(state.productsError.value).toBe(false);
    expect(state.productsRefetching.value).toBe(true);
  });

  it("surfaces error state when vue-query reports a request error", () => {
    mocks.isError.value = true;
    mocks.data.value = undefined;
    mocks.isPending.value = false;

    const { state } = createQueryState();

    expect(state.requestState.value).toBe("error");
    expect(state.productsError.value).toBe(true);
  });

  it.each(["error", "partial"] as const)("recovers from %s on reconnect without persisting it", async outcome => {
    createQueryState();
    const { queryKey, ...options } = mocks.queryOptions as QueryObserverOptions<OffreProductsBatchResult> & {
      queryKey: { value: readonly unknown[] };
    };
    const client = createWidgetQueryClient();
    const observerOptions = { ...options, queryKey: queryKey.value, enabled: true };
    const observer = new QueryObserver(client, observerOptions);
    const queryHash = observer.getCurrentQuery().queryHash;
    // Older builds stored failed batches as successful TanStack queries.
    window.sessionStorage.setItem(`offre-widget:products-batch-${queryHash}`, JSON.stringify({
      buster: "offre-widget-v1",
      queryHash,
      queryKey: queryKey.value,
      state: { status: "success", dataUpdatedAt: Date.now(), data: { meta: { requestState: outcome } } }
    }));
    const search = mocks.packagePriceSearchList;
    const failure = new TypeError("offline");
    search.mockRejectedValue(failure);
    if (outcome === "partial") {
      search.mockResolvedValueOnce({ result: { products: [{ hotel: { id: "101" }, offers: [{}] }] } });
    }
    client.mount();
    const unsubscribe = observer.subscribe(() => {});
    try {
      await vi.waitFor(() => expect(observer.getCurrentResult().isFetching).toBe(false));
      const result = observer.getCurrentResult();
      if (outcome === "error") {
        expect(result.error).toBe(failure);
      } else {
        expect(result.data?.meta.requestState).toBe("partial");
        expect(result.data?.payload.products).toHaveLength(1);
      }
      expect(search).toHaveBeenCalledTimes(2);
      expect(window.sessionStorage.length).toBe(0);
      onlineManager.setOnline(false);
      search.mockResolvedValue({ result: { products: [] } });
      onlineManager.setOnline(true);
      await vi.waitFor(() => expect(window.sessionStorage.length).toBe(1));
      expect(search).toHaveBeenCalledTimes(4);
      expect(observer.getCurrentResult().data?.meta.requestState).toBe("success");
      expect(observer.getCurrentResult().data?.payload.products).toEqual([]);

      const freshClient = createWidgetQueryClient();
      const restored = await new QueryObserver(freshClient, observerOptions).refetch();
      expect(restored.data?.meta.requestState).toBe("success");
      expect(search).toHaveBeenCalledTimes(4);
      freshClient.clear();
    } finally {
      unsubscribe();
      client.unmount();
      client.clear();
      onlineManager.setOnline(true);
      window.sessionStorage.clear();
    }
  });

  it("retries missing hotels before another group's first request finishes", async () => {
    mocks.groupFirstTwoHotels = true;
    const { state } = createQueryState();
    const queryOptions = mocks.queryOptions as {
      queryFn: (context: { signal: AbortSignal }) => Promise<OffreProductsBatchResult>;
    };
    let resolveSlowGroup!: (value: { result: B2CPriceSearchResult }) => void;
    const slowGroup = new Promise<{ result: B2CPriceSearchResult }>((resolve) => {
      resolveSlowGroup = resolve;
    });
    const requests: string[][] = [];
    mocks.packagePriceSearchList.mockImplementation((criteria) => {
      const hotelIds = criteria.arrivalLocations.map(({ id }: { id: string }) => id);
      requests.push(hotelIds);
      if (hotelIds[0] === "303") {
        return slowGroup;
      }
      return Promise.resolve({
        result: {
          products: [{
            hotel: { id: hotelIds[0] },
            offers: [{ price: { amount: 500 } }]
          }]
        }
      });
    });

    const request = queryOptions.queryFn({ signal: new AbortController().signal });
    try {
      await vi.waitFor(() => expect(requests).toEqual([["101", "202"], ["303"], ["202"]]));
      expect(state.preview.value?.products.map(product => product.hotel?.id)).toEqual(["101", "202"]);
      expect(state.productsList.value).toEqual([]);
    } finally {
      resolveSlowGroup({ result: { products: [] } });
    }
    const result = await request;
    expect(result.payload.products.map((product) => product.hotel?.id)).toEqual(["101", "202"]);
    expect(result.meta.queryCount).toBe(3);
  });

  it("starts all groups together and retries only the missing hotel", async () => {
    mocks.groupFirstTwoHotels = true;
    const { hotels, pageSize } = createQueryState();
    hotels.value = Array.from({ length: 9 }, (_, i) => createHotel(String(101 + i)));
    pageSize.value = hotels.value.length;
    const { queryFn } = mocks.queryOptions as {
      queryFn: (context: { signal: AbortSignal }) => Promise<OffreProductsBatchResult>;
    };
    let finish!: () => void;
    const pending = new Promise<void>(resolve => { finish = resolve; });
    mocks.packagePriceSearchList.mockImplementation(async criteria => {
      await pending;
      const id = criteria.arrivalLocations[0].id;
      return { result: { products: [{ hotel: { id }, offers: [{ price: { amount: 500 } }] }] } };
    });

    const request = queryFn({ signal: new AbortController().signal });
    expect(mocks.packagePriceSearchList).toHaveBeenCalledTimes(8);
    finish();
    const result = await request;
    expect(result.payload.products.map(product => product.hotel?.id)).toEqual(["101", "103", "104", "105", "106", "107", "108", "109", "102"]);
    expect(result.meta.queryCount).toBe(9);
    expect(mocks.packagePriceSearchList).toHaveBeenCalledTimes(9);
  });

  it("retains the first offers when a missing-hotel retry fails", async () => {
    mocks.groupFirstTwoHotels = true;
    const { hotels } = createQueryState();
    hotels.value = hotels.value.slice(0, 2);
    const { queryFn } = mocks.queryOptions as {
      queryFn: (context: { signal: AbortSignal }) => Promise<OffreProductsBatchResult>;
    };
    mocks.packagePriceSearchList
      .mockResolvedValueOnce({ result: { products: [{ hotel: { id: "101" }, offers: [{}] }] } })
      .mockRejectedValueOnce(new TypeError("offline"));
    const result = await queryFn({ signal: new AbortController().signal });
    expect(result.meta).toMatchObject({ requestState: "partial", queryCount: 2 });
    expect(result.payload.products.map(product => product.hotel?.id)).toEqual(["101"]);
  });

  it("discards late results even when the transport ignores cancellation", async () => {
    createQueryState();
    const { queryFn } = mocks.queryOptions as {
      queryFn: (context: { signal: AbortSignal }) => Promise<unknown>;
    };
    const controller = new AbortController();
    mocks.packagePriceSearchList.mockResolvedValue({ result: { products: [] } });
    const request = queryFn({ signal: controller.signal });
    controller.abort();
    await expect(request).rejects.toMatchObject({ name: "AbortError" });
  });

  it("passes the query signal to price search and propagates cancellation", async () => {
    createQueryState();
    const queryOptions = mocks.queryOptions as {
      retry: boolean;
      queryFn: (context: { signal: AbortSignal }) => Promise<unknown>;
    };
    const controller = new AbortController();

    mocks.packagePriceSearchList.mockImplementation((_criterias, options) => {
      return new Promise((_resolve, reject) => {
        options.signal.addEventListener("abort", () => {
          reject(options.signal.reason);
        }, { once: true });
      });
    });

    const request = queryOptions.queryFn({ signal: controller.signal });
    const rejection = expect(request).rejects.toMatchObject({ name: "AbortError" });

    controller.abort();
    await rejection;

    expect(queryOptions.retry).toBe(false);
    expect(mocks.packagePriceSearchList).toHaveBeenCalledWith(
      expect.any(Object),
      { signal: controller.signal }
    );
  });
});
