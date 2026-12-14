import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { B2CHotelInfo, B2CLocation } from "@/offre/api";
import type { NormalizedOffreWidgetOptions } from "@/offre/lib/payload";
import { useOffreProductsCacheController } from "@/offre/composables/useOffreProductsCacheState";
import { mergeCachedProducts } from "@/offre/composables/useOffreProductsCacheState.helpers";
import { useOffreProductsQuery } from "@/offre/composables/useOffreProductsQuery";
import { resolveProductsQueryMode } from "@/offre/composables/useOffreProductsQuery.helpers";
import type { OffreHotelRuntimeEntry } from "@/offre/types";

export function useOffreProductsDataState(params: {
  activeRegionIdSource: MaybeRefOrGetter<string>;
  matchedHotelsSource: MaybeRefOrGetter<OffreHotelRuntimeEntry[]>;
  enabledSource?: MaybeRefOrGetter<boolean>;
  optionsSource: MaybeRefOrGetter<NormalizedOffreWidgetOptions>;
  hotelInfoByIdSource: MaybeRefOrGetter<Map<string, B2CHotelInfo>>;
  selectedTimeframeSource: MaybeRefOrGetter<string>;
  selectedDepartureSource: MaybeRefOrGetter<B2CLocation | null>;
  hotelOrderByIdSource: MaybeRefOrGetter<Map<string, number>>;
  currentPageSource: MaybeRefOrGetter<number>;
  pageSize: number;
  serverPageModeSource: MaybeRefOrGetter<boolean>;
  resetSignalSource?: MaybeRefOrGetter<unknown>;
}) {
  const queryMode = computed(() => resolveProductsQueryMode({
    hotels: toValue(params.matchedHotelsSource),
    currentPage: toValue(params.currentPageSource),
    pageSize: params.pageSize,
    serverPageMode: toValue(params.serverPageModeSource)
  }));
  const cacheController = useOffreProductsCacheController({
    activeRegionIdSource: params.activeRegionIdSource,
    matchedHotelsSource: params.matchedHotelsSource,
    visibleMatchedHotelsSource: () => queryMode.value.effectiveHotels,
    isListPageModeSource: params.serverPageModeSource,
    resetSignalSource: params.resetSignalSource
  });

  const productsQueryState = useOffreProductsQuery({
    optionsSource: params.optionsSource,
    queryModeSource: queryMode,
    hotelInfoByIdSource: params.hotelInfoByIdSource,
    selectedTimeframeSource: params.selectedTimeframeSource,
    selectedDepartureSource: params.selectedDepartureSource,
    hotelOrderByIdSource: params.hotelOrderByIdSource,
    enabledSource: computed(() => {
      return Boolean(toValue(params.enabledSource) ?? true)
        && cacheController.shouldFetchRegionProducts.value;
    })
  });

  const cacheState = cacheController.connectQueryState({
    productsListSource: productsQueryState.productsList,
    productReferenceSource: productsQueryState.productReference,
    requestStateSource: productsQueryState.requestState,
    productsErrorSource: productsQueryState.productsError,
    noMatchedProductsSource: productsQueryState.noMatchedProducts,
    queriedHotelIdsSource: productsQueryState.queriedHotelIds,
    productsDataUpdatedAtSource: productsQueryState.productsDataUpdatedAt,
    productsFetchingSource: productsQueryState.productsFetching
  });

  // Overlay the current search without marking hotels or regions as fetched.
  const { preview } = productsQueryState;
  const regionProductsSource = computed(() => mergeCachedProducts(
    cacheState.regionProductsSource.value, preview.value?.products ?? []
  ));
  const mapProductsSource = computed(() => mergeCachedProducts(
    cacheState.mapProductsSource.value, preview.value?.products ?? []
  ));

  return {
    ...productsQueryState,
    regionProductsSource,
    mapProductsSource,
    productReferenceSource: computed(() => preview.value?.reference ?? cacheState.productReferenceSource.value),
    effectiveRequestState: cacheState.effectiveRequestState,
    effectiveProductsError: cacheState.effectiveProductsError,
    effectiveNoMatchedProducts: cacheState.effectiveNoMatchedProducts,
    shouldFetchRegionProducts: cacheState.shouldFetchRegionProducts
  };
}
