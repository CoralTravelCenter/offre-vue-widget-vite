import { useQuery } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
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
import {
  buildOffreProductQueries,
} from "@/offre/lib/search-criterias";
import { createArrivalLocationKey } from "@/offre/lib/search-criterias-helpers";
import { offreQueryConfig, offreQueryKeys, offreQueryPersisters } from "@/offre/query";
import { runConcurrentSettledTasks } from "@/lib/concurrency";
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

const PRODUCTS_QUERY_CONCURRENCY = 6;
const MAX_PRICE_SEARCH_ATTEMPTS = 3;

function isAbortError(error: unknown) {
  return classifyB2CApiFailure(error).kind === "abort";
}

async function runOffreProductsBatchQuery(params: {
  signal: AbortSignal;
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

  async function searchGroupPrices(descriptors: typeof params.productQueryDescriptors) {
    const tasks = descriptors.map(({ onlyhotel, searchCriterias }) => {
      return () => searchPrices(onlyhotel, searchCriterias);
    });
    const responses = await runConcurrentSettledTasks(tasks, PRODUCTS_QUERY_CONCURRENCY);

    for (const response of responses) {
      if (response.status === "rejected" && isAbortError(response.reason)) {
        throw response.reason;
      }
    }

    return responses;
  }

  const debugRequests = shouldDebugOffreRequests();
  const maxAttempts = params.options.sortBy === "price" ? MAX_PRICE_SEARCH_ATTEMPTS : 1;
  let descriptors = params.productQueryDescriptors;
  const primaryStartedAt = getOffrePerformanceNow();
  let attemptResponses = await searchGroupPrices(descriptors);
  const primaryFinishedAt = getOffrePerformanceNow();
  const responses = [...attemptResponses];

  for (let attempt = 1; attempt < maxAttempts; attempt += 1) {
    const remainingDescriptors: typeof descriptors = [];
    for (const [index, response] of attemptResponses.entries()) {
      if (response.status !== "fulfilled") {
        continue;
      }

      const products = getPriceSearchProducts(response.value.result);
      if (attempt === 1 && products.length === 0) {
        continue;
      }

      const { hotels, onlyhotel, searchCriterias } = descriptors[index];
      const returnedHotelIds = new Set(products.map((product) => {
        return String(product.hotel?.id ?? "").trim();
      }));
      const missingHotels = hotels.filter(({ hotelId }) => !returnedHotelIds.has(hotelId));
      if (missingHotels.length === 0) {
        continue;
      }

      const missingLocations = new Set(missingHotels.map(({ arrivalLocation }) => {
        return createArrivalLocationKey(arrivalLocation);
      }));
      remainingDescriptors.push({
        hotels: missingHotels,
        onlyhotel,
        searchCriterias: {
          ...searchCriterias,
          arrivalLocations: searchCriterias.arrivalLocations.filter((location) => {
            return missingLocations.has(createArrivalLocationKey(location));
          }),
          paging: { ...searchCriterias.paging, pageSize: missingHotels.length }
        }
      });
    }

    if (remainingDescriptors.length === 0) {
      break;
    }

    descriptors = remainingDescriptors;
    attemptResponses = await searchGroupPrices(descriptors);
    responses.push(...attemptResponses);
  }

  const batchResult = aggregateProductsBatch({
    responses,
    options: params.options,
    hotelOrderById: params.hotelOrderById
  });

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
  const queriedHotelIds = computed(() => {
    return toValue(params.queryModeSource).effectiveHotels.map((hotel) => String(hotel.id));
  });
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

  const productsQuery = useQuery<OffreProductsBatchResult>({
    queryKey: productQueryKey,
    enabled: queryEnabled,
    staleTime: offreQueryConfig.productsBatch.staleTime,
    gcTime: offreQueryConfig.productsBatch.gcTime,
    retry: false,
    persister: offreQueryPersisters.productsBatch.persisterFn,
    queryFn: async ({ signal }) => {
      return runOffreProductsBatchQuery({
        signal,
        queryMode: toValue(params.queryModeSource),
        productQueryDescriptors: productQueryDescriptors.value,
        options: toValue(params.optionsSource),
        hotelOrderById: toValue(params.hotelOrderByIdSource)
      });
    }
  });

  return {
    productsQuery,
    refetchProducts: () => productsQuery.refetch(),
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
