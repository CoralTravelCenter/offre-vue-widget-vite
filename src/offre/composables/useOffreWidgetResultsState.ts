import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { resolveProductsListState } from "@/offre/lib/offre-widget-view";
import type { OffreRequestState } from "@/offre/types";

interface OffreWidgetResultsStateParams {
  effectiveRequestStateSource: MaybeRefOrGetter<OffreRequestState>;
  effectiveProductsErrorSource: MaybeRefOrGetter<boolean>;
  effectiveNoMatchedProductsSource: MaybeRefOrGetter<boolean>;
  productsPartialSource: MaybeRefOrGetter<boolean>;
  regionProductsCountSource: MaybeRefOrGetter<number>;
  mapProductsCountSource: MaybeRefOrGetter<number>;
  shouldFetchRegionProductsSource: MaybeRefOrGetter<boolean>;
  productsInitialLoadingSource: MaybeRefOrGetter<boolean>;
  productsRefetchingSource: MaybeRefOrGetter<boolean>;
  productsFetchingSource: MaybeRefOrGetter<boolean>;
  isListPageModeSource: MaybeRefOrGetter<boolean>;
}

function createProductsViewState(
  params: OffreWidgetResultsStateParams,
  productsCountSource: MaybeRefOrGetter<number>
) {
  return computed(() => {
    const productsCount = toValue(productsCountSource);

    return resolveProductsListState({
      requestState: toValue(params.effectiveRequestStateSource),
      productsError: toValue(params.effectiveProductsErrorSource) && productsCount === 0,
      productsPartial: toValue(params.productsPartialSource),
      noMatchedProducts: toValue(params.effectiveNoMatchedProductsSource) && productsCount === 0,
      hasProducts: productsCount > 0
    });
  });
}

export function useOffreWidgetResultsState(params: OffreWidgetResultsStateParams) {
  const productsListState = createProductsViewState(params, params.regionProductsCountSource);
  const mapProductsState = createProductsViewState(params, params.mapProductsCountSource);
  const productsFetchPending = computed(() => {
    return toValue(params.productsInitialLoadingSource)
      || toValue(params.productsRefetchingSource)
      || toValue(params.productsFetchingSource)
      || toValue(params.effectiveRequestStateSource) === "loading";
  });

  const showRegionSkeleton = computed(() => {
    return toValue(params.regionProductsCountSource) === 0
      && toValue(params.shouldFetchRegionProductsSource)
      && productsFetchPending.value;
  });

  const showMapSkeleton = computed(() => {
    return !toValue(params.isListPageModeSource)
      && toValue(params.mapProductsCountSource) === 0
      && toValue(params.shouldFetchRegionProductsSource)
      && productsFetchPending.value;
  });

  return {
    productsListState,
    mapProductsState,
    showRegionSkeleton,
    showMapSkeleton
  };
}
