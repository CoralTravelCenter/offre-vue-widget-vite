import { computed, toValue, watch, type MaybeRefOrGetter } from "vue";
import type { B2CPriceSearchReference, B2CProduct } from "@/offre/api";
import type { OffreHotelRuntimeEntry, OffreRequestState } from "@/offre/types";
import {
  createOffreProductsCacheRefs,
  createHotelIdSet,
  filterProductsByHotelIds,
  mergeBootstrappedRegionIds,
  mergeCachedProducts,
  mergeFetchedHotelIds,
  resetOffreProductsCacheRefs,
  resolveEffectiveNoMatchedProducts,
  resolveEffectiveProductsError,
  resolveEffectiveRequestState,
  resolveHasBootstrappedActiveRegion,
  resolvePendingRegionBootstrapId,
  resolveRegionOutcome,
  resolveShouldFetchRegionProducts,
  shouldPersistProductReference
} from "@/offre/composables/useOffreProductsCacheState.helpers";

interface ProductsCacheContextParams {
  activeRegionIdSource: MaybeRefOrGetter<string>;
  matchedHotelsSource: MaybeRefOrGetter<OffreHotelRuntimeEntry[]>;
  visibleMatchedHotelsSource: MaybeRefOrGetter<OffreHotelRuntimeEntry[]>;
  isListPageModeSource: MaybeRefOrGetter<boolean>;
  resetSignalSource?: MaybeRefOrGetter<unknown>;
}

interface ProductsCacheQuerySources {
  productsListSource: MaybeRefOrGetter<B2CProduct[]>;
  productReferenceSource: MaybeRefOrGetter<B2CPriceSearchReference>;
  requestStateSource: MaybeRefOrGetter<OffreRequestState>;
  productsErrorSource: MaybeRefOrGetter<boolean>;
  noMatchedProductsSource: MaybeRefOrGetter<boolean>;
  queriedHotelIdsSource: MaybeRefOrGetter<string[]>;
  productsDataUpdatedAtSource: MaybeRefOrGetter<number>;
  productsFetchingSource: MaybeRefOrGetter<boolean>;
}

type ProductsCacheStateParams = ProductsCacheContextParams & ProductsCacheQuerySources;

function createOffreProductsCacheBaseState(
  params: ProductsCacheContextParams,
  cacheRefs: ReturnType<typeof createOffreProductsCacheRefs>
) {
  const {
    bootstrappedRegionIds,
    productsCacheSource,
    fetchedHotelIdsSource
  } = cacheRefs;

  const activeRegionKey = computed(() => String(toValue(params.activeRegionIdSource) ?? "").trim());
  const visibleMatchedHotelIds = computed(() => {
    return createHotelIdSet(toValue(params.visibleMatchedHotelsSource));
  });

  const regionProductsSource = computed(() => {
    return filterProductsByHotelIds(productsCacheSource.value, visibleMatchedHotelIds.value);
  });

  const mapProductsSource = computed(() => {
    const matchedHotelIds = createHotelIdSet(toValue(params.matchedHotelsSource));
    return filterProductsByHotelIds(productsCacheSource.value, matchedHotelIds);
  });

  const fetchedHotelIds = computed(() => new Set(fetchedHotelIdsSource.value));
  const isRegionFullyCached = computed(() => {
    const targetHotels = toValue(params.isListPageModeSource)
      ? toValue(params.visibleMatchedHotelsSource)
      : toValue(params.matchedHotelsSource);

    return targetHotels.length > 0 && targetHotels.every((hotel) => {
      return fetchedHotelIds.value.has(String(hotel.id));
    });
  });

  const hasBootstrappedActiveRegion = computed(() => {
    return resolveHasBootstrappedActiveRegion(activeRegionKey.value, bootstrappedRegionIds.value);
  });

  const shouldFetchRegionProducts = computed(() => {
    return resolveShouldFetchRegionProducts({
      matchedHotelsCount: toValue(params.matchedHotelsSource).length,
      isRegionFullyCached: isRegionFullyCached.value,
      hasBootstrappedActiveRegion: hasBootstrappedActiveRegion.value
    });
  });

  return {
    activeRegionKey,
    regionProductsSource,
    mapProductsSource,
    shouldFetchRegionProducts,
    hasBootstrappedActiveRegion
  };
}

export function useOffreProductsCacheController(params: ProductsCacheContextParams) {
  const cacheRefs = createOffreProductsCacheRefs();
  const baseState = createOffreProductsCacheBaseState(params, cacheRefs);

  watch(() => toValue(params.resetSignalSource), () => {
    resetOffreProductsCacheRefs(cacheRefs);
  }, { immediate: true });

  function connectQueryState(querySources: ProductsCacheQuerySources) {
    const {
      bootstrappedRegionIds,
      pendingRegionBootstrapId,
      regionOutcomeById,
      productsCacheSource,
      cachedProductReference,
      fetchedHotelIdsSource
    } = cacheRefs;
    const {
      activeRegionKey,
      shouldFetchRegionProducts
    } = baseState;

    const activeRegionOutcome = computed(() => {
      return regionOutcomeById.value[activeRegionKey.value] ?? null;
    });

    const effectiveRequestState = computed<OffreRequestState>(() => {
      return resolveEffectiveRequestState(
        toValue(querySources.requestStateSource),
        activeRegionOutcome.value
      );
    });

    const effectiveProductsError = computed(() => {
      return resolveEffectiveProductsError(
        toValue(querySources.productsErrorSource),
        activeRegionOutcome.value
      );
    });

    const effectiveNoMatchedProducts = computed(() => {
      return resolveEffectiveNoMatchedProducts(
        toValue(querySources.noMatchedProductsSource),
        activeRegionOutcome.value
      );
    });

    function registerProductsPersistenceSync() {
      watch([
        () => toValue(querySources.productsListSource),
        () => toValue(querySources.productsDataUpdatedAtSource)
      ], ([nextProducts, dataUpdatedAt]) => {
        const hasSuccessfulResponse = dataUpdatedAt > 0
          && toValue(querySources.requestStateSource) === "success"
          && !toValue(querySources.productsErrorSource);
        const refreshedHotelIds = hasSuccessfulResponse
          ? new Set(toValue(querySources.queriedHotelIdsSource))
          : undefined;
        productsCacheSource.value = mergeCachedProducts(productsCacheSource.value, nextProducts, refreshedHotelIds);
      }, { immediate: true });

      watch([
        () => toValue(querySources.productReferenceSource),
        () => toValue(querySources.productsListSource)
      ], ([nextReference, productsList]) => {
        const persistedReference = shouldPersistProductReference(nextReference, productsList);

        if (persistedReference) {
          cachedProductReference.value = persistedReference;
        }
      }, { immediate: true });

      watch(() => toValue(querySources.productsDataUpdatedAtSource), (dataUpdatedAt) => {
        if (dataUpdatedAt <= 0) {
          return;
        }

        fetchedHotelIdsSource.value = mergeFetchedHotelIds(
          fetchedHotelIdsSource.value,
          toValue(querySources.queriedHotelIdsSource),
          toValue(querySources.requestStateSource),
          toValue(querySources.productsErrorSource)
        );
      }, { immediate: true, flush: "post" });
    }

    function registerRegionOutcomeSync() {
      watch([
        activeRegionKey,
        () => toValue(querySources.requestStateSource),
        () => toValue(querySources.productsErrorSource),
        () => toValue(querySources.noMatchedProductsSource)
      ], ([regionKey, nextRequestState, hasError, hasNoMatched]) => {
        const nextOutcome = resolveRegionOutcome(nextRequestState, hasError, hasNoMatched);

        if (!regionKey || !nextOutcome) {
          return;
        }

        regionOutcomeById.value = {
          ...regionOutcomeById.value,
          [regionKey]: nextOutcome
        };
      }, { immediate: true });
    }

    function registerRegionBootstrapSync() {
      watch([
        () => toValue(params.activeRegionIdSource),
        shouldFetchRegionProducts,
        () => toValue(querySources.productsFetchingSource)
      ], ([nextRegionId, shouldFetch, isFetching]) => {
        const nextPendingRegionBootstrapId = resolvePendingRegionBootstrapId({
          activeRegionId: String(nextRegionId ?? ""),
          shouldFetch,
          isFetching
        });

        if (nextPendingRegionBootstrapId === "") {
          pendingRegionBootstrapId.value = "";
          return;
        }

        if (nextPendingRegionBootstrapId) {
          pendingRegionBootstrapId.value = nextPendingRegionBootstrapId;
        }
      }, { immediate: true });

      watch([
        () => toValue(querySources.productsFetchingSource),
        () => toValue(querySources.requestStateSource),
        () => toValue(querySources.productsErrorSource),
        () => toValue(querySources.queriedHotelIdsSource)
      ], ([isFetching, nextRequestState, hasError, nextQueriedHotelIds]) => {
        const nextBootstrappedRegionIds = mergeBootstrappedRegionIds(
          bootstrappedRegionIds.value,
          pendingRegionBootstrapId.value,
          nextRequestState,
          hasError,
          nextQueriedHotelIds,
          isFetching
        );

        if (nextBootstrappedRegionIds !== bootstrappedRegionIds.value) {
          bootstrappedRegionIds.value = nextBootstrappedRegionIds;
          pendingRegionBootstrapId.value = "";
        }
      }, { immediate: true });
    }

    registerProductsPersistenceSync();
    registerRegionOutcomeSync();
    registerRegionBootstrapSync();

    return {
      ...baseState,
      productReferenceSource: cachedProductReference,
      effectiveRequestState,
      effectiveProductsError,
      effectiveNoMatchedProducts
    };
  }

  return {
    ...baseState,
    connectQueryState
  };
}

export function useOffreProductsCacheState(params: ProductsCacheStateParams) {
  const controller = useOffreProductsCacheController(params);
  return controller.connectQueryState(params);
}
