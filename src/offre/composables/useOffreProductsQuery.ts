import { useQuery } from "@tanstack/vue-query";
import { computed, shallowRef, watch, toValue, type MaybeRefOrGetter } from "vue";
import {
  classifyB2CApiFailure,
  hotelPriceSearchList,
  logOffreDebug,
  packagePriceSearchList,
  shouldDebugOffreRequests
} from "@/offre/api";
import type {
  B2CHotelInfo,
  B2CLocation,
  B2CPriceSearchCriterias,
  OffreProductsBatchResult
} from "@/offre/api";
import type { NormalizedOffreWidgetOptions } from "@/offre/lib/payload";
import { aggregateProductsBatch, getPriceSearchProducts } from "@/offre/lib/products-batch";
import { buildOffreProductQueries } from "@/offre/lib/search-criterias";
import { createArrivalLocationKey } from "@/offre/lib/search-criterias-helpers";
import { offreQueryConfig, offreQueryKeys, offreQueryPersisters } from "@/offre/query";
import {
  buildProductsQueryDescriptorsDebugPayload,
  buildProductsQueryTimingDebugPayload,
  type OffreProductsQueryMode,
  resolveNoMatchedProducts,
  resolveProductsError,
  resolveProductsRequestState
} from "@/offre/composables/useOffreProductsQuery.helpers";
import {
  getOffrePerformanceNow,
  markOffrePerformance,
  OFFRE_PERFORMANCE_MARKS
} from "@/lib/offre-performance";

const MAX_PRICE_SEARCH_ATTEMPTS = 3;

function isAbortError(error: unknown) {
  return classifyB2CApiFailure(error).kind === "abort";
}

async function runOffreProductsBatchQuery(params: {
  signal: AbortSignal;
  onProgress: (payload: OffreProductsBatchResult["payload"]) => void;
  queryMode: OffreProductsQueryMode;
  productQueryDescriptors: ReturnType<typeof buildOffreProductQueries>;
  options: NormalizedOffreWidgetOptions;
  hotelOrderById: Map<string, number>;
}) {
  const totalStartedAt = getOffrePerformanceNow();
  markOffrePerformance(OFFRE_PERFORMANCE_MARKS.productsRequestStart, {
    queryCount: params.productQueryDescriptors.length,
    hotelCount: params.queryMode.effectiveHotels.length,
    currentPage: params.queryMode.currentPage
  });
  async function searchPrices(onlyHotel: boolean, criteria: B2CPriceSearchCriterias) {
    params.signal.throwIfAborted();
    const response = await (onlyHotel
      ? hotelPriceSearchList(criteria, { signal: params.signal })
      : packagePriceSearchList(criteria, { signal: params.signal }));

    if (params.options.sortBy !== "price") {
      return response;
    }

    const { result } = response;
    return {
      ...response,
      result: {
        ...result,
        products: result.products?.filter((product) => product.offers?.length),
        topProducts: result.topProducts?.filter((product) => product.offers?.length)
      }
    };
  }

  const debugRequests = shouldDebugOffreRequests();
  const maxAttempts = params.options.sortBy === "price" ? MAX_PRICE_SEARCH_ATTEMPTS : 1;
  const primaryStartedAt = getOffrePerformanceNow();
  let primaryFinishedAt = primaryStartedAt;

  const groups = params.productQueryDescriptors;
  const responses: Array<PromiseSettledResult<Awaited<ReturnType<typeof searchPrices>>>> = [];
  let activeGroups = groups.length;

  function aggregate() {
    return aggregateProductsBatch({
      responses: responses.filter(Boolean),
      options: params.options,
      hotelOrderById: params.hotelOrderById
    });
  }

  async function searchGroupPrices(descriptor: (typeof groups)[number], index: number) {
    let { hotels, searchCriterias } = descriptor;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      // Preserve attempt and group order regardless of network timing.
      const slot = attempt * groups.length + index;
      let response: Awaited<ReturnType<typeof searchPrices>>;
      try {
        response = await searchPrices(descriptor.onlyhotel, searchCriterias);
      } catch (error) {
        if (isAbortError(error)) {
          throw error;
        }
        responses[slot] = { status: "rejected", reason: error };
        break;
      } finally {
        if (attempt === 0) {
          primaryFinishedAt = getOffrePerformanceNow();
        }
      }

      params.signal.throwIfAborted();
      responses[slot] = { status: "fulfilled", value: response };
      const products = getPriceSearchProducts(response.result);
      if (attempt === 0 && products.length === 0) break;

      const returnedHotelIds = new Set(products.map((product) => {
        return String(product.hotel?.id ?? "").trim();
      }));
      hotels = hotels.filter(({ hotelId }) => !returnedHotelIds.has(hotelId));
      const retryMissing = attempt + 1 < maxAttempts && hotels.length > 0;
      if (params.options.sortBy === "price" && products.length && (retryMissing || activeGroups > 1)) {
        params.onProgress(aggregate().payload);
      }
      if (!retryMissing) {
        break;
      }

      const missingLocations = new Set(hotels.map(({ arrivalLocation }) => {
        return createArrivalLocationKey(arrivalLocation);
      }));
      searchCriterias = {
        ...searchCriterias,
        arrivalLocations: searchCriterias.arrivalLocations.filter((location) => {
          return missingLocations.has(createArrivalLocationKey(location));
        }),
        paging: { ...searchCriterias.paging, pageSize: hotels.length }
      };
    }

    activeGroups -= 1;
  }

  await Promise.all(groups.map(searchGroupPrices));
  params.signal.throwIfAborted();
  const batchResult = aggregate();

  if (debugRequests) {
    logOffreDebug(
      "products-query descriptors",
      buildProductsQueryDescriptorsDebugPayload(params.queryMode, params.productQueryDescriptors)
    );

    logOffreDebug(
      "products-query timing",
      buildProductsQueryTimingDebugPayload({
        queryMode: params.queryMode,
        productQueryDescriptors: params.productQueryDescriptors,
        batchResult,
        totalDurationMs: Math.round(getOffrePerformanceNow() - totalStartedAt),
        primaryDurationMs: Math.round(primaryFinishedAt - primaryStartedAt)
      })
    );
  }

  markOffrePerformance(OFFRE_PERFORMANCE_MARKS.productsRequestEnd, {
    queryCount: params.productQueryDescriptors.length,
    hotelCount: params.queryMode.effectiveHotels.length,
    currentPage: params.queryMode.currentPage,
    durationMs: Math.round(getOffrePerformanceNow() - totalStartedAt),
    requestState: batchResult.meta.requestState,
    resultProducts: batchResult.payload.products.length
  });

  if (batchResult.meta.requestState === "error") {
    throw responses.find(response => response.status === "rejected")?.reason ?? new Error("All price searches failed");
  }
  return batchResult;
}

export function useOffreProductsQuery(params: {
  optionsSource: MaybeRefOrGetter<NormalizedOffreWidgetOptions>;
  queryModeSource: MaybeRefOrGetter<OffreProductsQueryMode>;
  hotelInfoByIdSource: MaybeRefOrGetter<Map<string, B2CHotelInfo>>;
  selectedTimeframeSource: MaybeRefOrGetter<string>;
  selectedDepartureSource: MaybeRefOrGetter<B2CLocation | null>;
  hotelOrderByIdSource: MaybeRefOrGetter<Map<string, number>>;
  enabledSource?: MaybeRefOrGetter<boolean>;
}) {
  const productsList = computed(() => productsQuery.data.value?.payload.products ?? []);
  const productReference = computed(() => productsQuery.data.value?.payload.reference ?? {});
  const productsCount = computed(() => productsList.value.length);
  const batchRequestState = computed(() => productsQuery.data.value?.meta.requestState);
  const productsInitialLoading = computed(() => {
    return productsQuery.isPending.value && productsCount.value === 0;
  });
  const requestState = computed(() => {
    return resolveProductsRequestState({
      queryEnabled: queryEnabled.value,
      isPending: productsQuery.isPending.value,
      isError: productsQuery.isError.value,
      productsCount: productsCount.value,
      batchRequestState: batchRequestState.value
    });
  });
  const noMatchedProducts = computed(() => {
    return resolveNoMatchedProducts({
      descriptorsCount: productQueryDescriptors.value.length,
      isPending: productsQuery.isPending.value,
      isError: productsQuery.isError.value,
      productsCount: productsCount.value,
      batchRequestState: batchRequestState.value
    });
  });
  const productsError = computed(() => {
    return resolveProductsError({
      isError: productsQuery.isError.value,
      batchRequestState: batchRequestState.value
    });
  });
  const productQueryDescriptors = computed(() => {
    return buildOffreProductQueries({
      hotels: toValue(params.queryModeSource).effectiveHotels,
      hotelInfoById: toValue(params.hotelInfoByIdSource),
      selectedTimeframe: toValue(params.selectedTimeframeSource),
      selectedDeparture: toValue(params.selectedDepartureSource),
      options: toValue(params.optionsSource)
    });
  });
  const queriedHotelIds = computed(() => {
    return productQueryDescriptors.value.flatMap(({ hotels }) => hotels.map(({ hotelId }) => hotelId));
  });
  const productQueryKey = computed(() => {
    const key = offreQueryKeys.productsBatch(
      productQueryDescriptors.value.map((descriptor) => descriptor.searchCriterias)
    );
    return toValue(params.optionsSource).sortBy === "price"
      ? [...key, "retry-missing-hotel-group", MAX_PRICE_SEARCH_ATTEMPTS] as const
      : key;
  });
  const queryEnabled = computed(() => {
    return Boolean(toValue(params.enabledSource) ?? true)
      && productQueryDescriptors.value.length > 0;
  });

  // Only the final batch goes through TanStack Query and its persister.
  const preview = shallowRef<OffreProductsBatchResult["payload"]>();
  const productsQuery = useQuery<OffreProductsBatchResult>({
    queryKey: productQueryKey,
    enabled: queryEnabled,
    staleTime: query => query.state.data?.meta.requestState === "partial"
      ? 0
      : offreQueryConfig.productsBatch.staleTime,
    gcTime: offreQueryConfig.productsBatch.gcTime,
    retry: false,
    persister: offreQueryPersisters.productsBatch.persisterFn,
    queryFn: async ({ signal }) => {
      preview.value = undefined;
      return runOffreProductsBatchQuery({
        onProgress: payload => { preview.value = payload; },
        signal,
        queryMode: toValue(params.queryModeSource),
        productQueryDescriptors: productQueryDescriptors.value,
        options: toValue(params.optionsSource),
        hotelOrderById: toValue(params.hotelOrderByIdSource)
      });
    }
  });

  watch(() => productsQuery.isFetching.value, fetching => {
    if (!fetching) preview.value = undefined;
  });
  watch(() => JSON.stringify(productQueryKey.value), () => {
    preview.value = undefined;
  }, { flush: "sync" });

  return {
    preview,
    productsQuery,
    queriedHotelIds,
    productsList,
    productReference,
    productsInitialLoading,
    requestState,
    noMatchedProducts,
    productsPartial: computed(() => batchRequestState.value === "partial"),
    productsError,
    productsDataUpdatedAt: computed(() => productsQuery.dataUpdatedAt.value),
    productsFetching: computed(() => productsQuery.isFetching.value),
    productsRefetching: computed(() => productsQuery.isRefetching.value)
  };
}
