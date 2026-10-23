import { computed, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from "vue";
import type { BrandKey } from "@/brands/types";
import { useOffreFiltersQueryState } from "@/offre/composables/useOffreFiltersQueryState";
import { useOffreLoadMoreState } from "@/offre/composables/useOffreLoadMoreState";
import { useOffreProductsDataState } from "@/offre/composables/useOffreProductsDataState";
import { useOffreProductsBackfillState } from "@/offre/composables/useOffreProductsBackfillState";
import { useOffreRegionPagingState } from "@/offre/composables/useOffreRegionPagingState";
import { useOffreWidgetLayoutState } from "@/offre/composables/useOffreWidgetLayoutState";
import { useOffreWidgetListState } from "@/offre/composables/useOffreWidgetListState";
import { useOffreWidgetResultsState } from "@/offre/composables/useOffreWidgetResultsState";
import { useOffreWidgetRuntimeState } from "@/offre/composables/useOffreWidgetRuntimeState";
import { useOffreWidgetSessionState } from "@/offre/composables/useOffreWidgetSessionState";
import { useOffreWidgetUiState } from "@/offre/composables/useOffreWidgetUiState";
import { useOffreWidgetVisibilityState } from "@/offre/composables/useOffreWidgetVisibilityState";
import {
  getWidgetHotelId,
  type NormalizedOffreWidgetOptions,
  type NormalizedWidgetHotelDescriptor
} from "@/offre/lib/payload";
import { buildWidgetPersistenceKey } from "@/offre/lib/offre-widget-root";
import type { OffreViewMode } from "@/offre/types";
import { markOffrePerformance, OFFRE_PERFORMANCE_MARKS } from "@/lib/offre-performance";

const PRODUCTS_PAGE_SIZE = 5;

interface OffreWidgetControllerParams {
  instanceIdSource: MaybeRefOrGetter<string>;
  brandKeySource: MaybeRefOrGetter<BrandKey>;
  optionsSource: MaybeRefOrGetter<NormalizedOffreWidgetOptions>;
  hotelsListSource: MaybeRefOrGetter<NormalizedWidgetHotelDescriptor[]>;
  widgetRootRef: Ref<HTMLElement | null>;
}

export function useOffreWidgetController(params: OffreWidgetControllerParams) {
  const { hasEnteredViewport: hasEnteredBootstrapRange } = useOffreWidgetVisibilityState({
    targetRef: params.widgetRootRef,
    rootMargin: "1000px 0px 1000px 0px",
    markVisiblePerformance: false
  });
  const { hasEnteredViewport } = useOffreWidgetVisibilityState({
    targetRef: params.widgetRootRef,
    instanceIdSource: params.instanceIdSource
  });

  const filtersState = useOffreFiltersQueryState(
    params.optionsSource,
    params.hotelsListSource,
    hasEnteredBootstrapRange
  );
  const {
    activeRegionId,
    departures,
    departuresError,
    departuresQuery,
    hotelInfoById,
    hotelsInfoError,
    matchedHotelsDirectory,
    options,
    regionTabs,
    regionsLoading,
    selectedDeparture,
    selectedDepartureId,
    selectedTimeframe,
    timeframeOptions,
    setActiveRegion
  } = filtersState;

  const hotelOrderById = computed(() => {
    return toValue(params.hotelsListSource).reduce<Map<string, number>>((accumulator, hotelEntry, index) => {
      const hotelId = getWidgetHotelId(hotelEntry);

      if (hotelId !== null && hotelId !== undefined && !accumulator.has(String(hotelId))) {
        accumulator.set(String(hotelId), index);
      }

      return accumulator;
    }, new Map<string, number>());
  });
  const widgetHotelIds = computed(() => {
    return toValue(params.hotelsListSource).map((hotelEntry) => getWidgetHotelId(hotelEntry));
  });
  const guestsPersistenceKey = computed(() => {
    return buildWidgetPersistenceKey({
      brandKey: toValue(params.brandKeySource),
      hotelIds: widgetHotelIds.value,
      options: toValue(params.optionsSource)
    });
  });

  const uiState = useOffreWidgetUiState({
    optionsSource: options,
    storageKeySource: guestsPersistenceKey
  });
  const {
    defaultGuests,
    selectedGuests,
    effectiveSearchOptions,
    guestsFilterKey,
    handleGuestsApply,
    handleGuestsReset
  } = uiState;

  const { viewModePersistenceKey, resetNonce } = useOffreWidgetSessionState({
    brandKeySource: params.brandKeySource,
    hotelIdsSource: widgetHotelIds,
    optionsSource: params.optionsSource,
    effectiveSearchOptionsSource: effectiveSearchOptions,
    selectedDepartureIdSource: selectedDepartureId,
    selectedTimeframeSource: selectedTimeframe,
    guestsFilterKeySource: guestsFilterKey
  });

  const departuresLoading = computed(() => departuresQuery.isPending.value);
  let hasMarkedBootstrapReady = false;

  watch(
    [hasEnteredBootstrapRange, regionsLoading, departuresLoading],
    ([isInBootstrapRange, isRegionsLoading, isDeparturesLoading]) => {
      if (hasMarkedBootstrapReady || !isInBootstrapRange || isRegionsLoading || isDeparturesLoading) {
        return;
      }

      hasMarkedBootstrapReady = true;
      markOffrePerformance(OFFRE_PERFORMANCE_MARKS.bootstrapReady, {
        instanceId: toValue(params.instanceIdSource),
        hotelsInfoError: hotelsInfoError.value,
        departuresError: departuresError.value
      });
    },
    { immediate: true }
  );

  const viewMode = ref<OffreViewMode>("list");
  const currentProductsResetSignal = computed(() => resetNonce.value);
  const { currentPage } = useOffreRegionPagingState({
    activeRegionIdSource: activeRegionId,
    resetSignalSource: currentProductsResetSignal
  });
  const productsQueryPage = ref(1);
  const {
    hotelRuntimeById,
    isListPageMode,
    visibleMatchedHotels
  } = useOffreWidgetRuntimeState({
    matchedHotelsSource: matchedHotelsDirectory,
    viewModeRef: viewMode,
    currentPageRef: productsQueryPage,
    pageSize: PRODUCTS_PAGE_SIZE
  });

  const productsState = useOffreProductsDataState({
    activeRegionIdSource: activeRegionId,
    enabledSource: hasEnteredViewport,
    optionsSource: effectiveSearchOptions,
    matchedHotelsSource: matchedHotelsDirectory,
    visibleMatchedHotelsSource: visibleMatchedHotels,
    hotelInfoByIdSource: hotelInfoById,
    selectedTimeframeSource: selectedTimeframe,
    selectedDepartureSource: selectedDeparture,
    hotelOrderByIdSource: hotelOrderById,
    currentPageSource: productsQueryPage,
    pageSizeSource: computed(() => PRODUCTS_PAGE_SIZE),
    serverPageModeSource: isListPageMode,
    resetSignalSource: currentProductsResetSignal
  });
  const {
    noMatchedProducts,
    productsPartial,
    productsError,
    productsFetching,
    productsInitialLoading,
    productsRefetching,
    productsDataUpdatedAt,
    regionProductsSource,
    mapProductsSource,
    productReferenceSource,
    effectiveRequestState,
    effectiveProductsError,
    effectiveNoMatchedProducts,
    shouldFetchRegionProducts
  } = productsState;

  const { backfillPending } = useOffreProductsBackfillState({
    queryPageRef: productsQueryPage,
    currentPageSource: currentPage,
    totalHotelsSource: computed(() => matchedHotelsDirectory.value.length),
    productsCountSource: computed(() => regionProductsSource.value.length),
    productsDataUpdatedAtSource: productsDataUpdatedAt,
    requestStateSource: effectiveRequestState,
    productsErrorSource: effectiveProductsError,
    productsPartialSource: productsPartial,
    activeRegionIdSource: activeRegionId,
    resetSignalSource: currentProductsResetSignal,
    pageSize: PRODUCTS_PAGE_SIZE
  });
  const visibleRegionProducts = computed(() => {
    if (!isListPageMode.value) {
      return regionProductsSource.value;
    }

    return regionProductsSource.value.slice(0, currentPage.value * PRODUCTS_PAGE_SIZE);
  });

  const listState = useOffreWidgetListState({
    productsSource: visibleRegionProducts,
    activeRegionIdSource: activeRegionId,
    resetOnActiveRegionChange: false,
    selectedDepartureIdSource: selectedDepartureId,
    selectedTimeframeSource: selectedTimeframe,
    guestsFilterKeySource: guestsFilterKey,
    storageKeySource: viewModePersistenceKey,
    totalItemsSource: computed(() => {
      return isListPageMode.value ? matchedHotelsDirectory.value.length : regionProductsSource.value.length;
    }),
    prePaginatedSource: isListPageMode,
    viewModeRef: viewMode,
    currentPageRef: currentPage,
    pageSize: PRODUCTS_PAGE_SIZE
  });
  const {
    totalProducts,
    hasPagination,
    canLoadMore,
    paginatedProducts,
    tourTypeByHotelId,
    setHotelTourType
  } = listState;

  const loadMoreState = useOffreLoadMoreState({
    currentPageRef: currentPage,
    canLoadMoreSource: canLoadMore,
    totalProductsSource: totalProducts,
    paginatedProductsLengthSource: computed(() => paginatedProducts.value.length),
    productsFetchingSource: productsFetching,
    productsErrorSource: productsError,
    productsPartialSource: productsPartial,
    noMatchedProductsSource: noMatchedProducts,
    backfillPendingSource: backfillPending,
    resetSignalSource: currentProductsResetSignal,
    pageSize: PRODUCTS_PAGE_SIZE
  });
  const {
    loadMoreIssueMessage,
    loadMoreSkeletonItems,
    loadMoreButtonLabel,
    handleLoadMore
  } = loadMoreState;

  const layoutState = useOffreWidgetLayoutState({
    viewModeRef: viewMode,
    activeRegionIdSource: activeRegionId,
    selectedDepartureIdSource: selectedDepartureId,
    selectedTimeframeSource: selectedTimeframe
  });
  const {
    navigationFixedOptions,
    navigationFloating,
    hasActivatedMapView,
    mapViewKey
  } = layoutState;

  const resultsState = useOffreWidgetResultsState({
    effectiveRequestStateSource: effectiveRequestState,
    effectiveProductsErrorSource: effectiveProductsError,
    effectiveNoMatchedProductsSource: effectiveNoMatchedProducts,
    productsPartialSource: productsPartial,
    regionProductsCountSource: computed(() => regionProductsSource.value.length),
    mapProductsCountSource: computed(() => mapProductsSource.value.length),
    shouldFetchRegionProductsSource: shouldFetchRegionProducts,
    productsInitialLoadingSource: productsInitialLoading,
    productsRefetchingSource: productsRefetching,
    productsFetchingSource: productsFetching,
    isListPageModeSource: isListPageMode
  });

  return {
    activeRegionId,
    departures,
    departuresError,
    departuresLoading,
    hotelsInfoError,
    regionTabs,
    regionsLoading,
    selectedDeparture,
    selectedDepartureId,
    selectedTimeframe,
    timeframeOptions,
    setActiveRegion,
    defaultGuests,
    selectedGuests,
    effectiveSearchOptions,
    handleGuestsApply,
    handleGuestsReset,
    viewMode,
    hotelRuntimeById,
    productsPartial,
    productsFetching,
    regionProductsSource,
    mapProductsSource,
    productReferenceSource,
    effectiveProductsError,
    effectiveNoMatchedProducts,
    totalProducts,
    hasPagination,
    canLoadMore,
    paginatedProducts,
    tourTypeByHotelId,
    setHotelTourType,
    loadMoreIssueMessage,
    loadMoreSkeletonItems,
    loadMoreButtonLabel,
    handleLoadMore,
    navigationFixedOptions,
    navigationFloating,
    hasActivatedMapView,
    mapViewKey,
    ...resultsState
  };
}
