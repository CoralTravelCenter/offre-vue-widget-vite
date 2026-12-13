import { computed, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from "vue";

export function useOffreLoadMoreState(params: {
  currentPageRef: Ref<number>;
  serverPageModeSource?: MaybeRefOrGetter<boolean>;
  canLoadMoreSource: MaybeRefOrGetter<boolean>;
  totalProductsSource: MaybeRefOrGetter<number>;
  paginatedProductsLengthSource: MaybeRefOrGetter<number>;
  productsFetchingSource: MaybeRefOrGetter<boolean>;
  productsErrorSource: MaybeRefOrGetter<boolean>;
  productsPartialSource?: MaybeRefOrGetter<boolean>;
  activeRegionIdSource?: MaybeRefOrGetter<string>;
  viewModeSource?: MaybeRefOrGetter<string>;
  backfillPendingSource?: MaybeRefOrGetter<boolean>;
  resetSignalSource?: MaybeRefOrGetter<unknown>;
  pageSize?: number;
}) {
  const pageSize = params.pageSize ?? 5;
  const loadMoreIssueMessage = ref("");
  const startLength = ref<number | null>(null);

  watch([
    () => toValue(params.resetSignalSource),
    () => toValue(params.activeRegionIdSource),
    () => toValue(params.viewModeSource)
  ], () => {
    loadMoreIssueMessage.value = "";
    startLength.value = null;
  });

  // Wait for the new query and the visible list to settle before deciding on rollback.
  watch([
    startLength,
    () => toValue(params.productsFetchingSource),
    () => toValue(params.backfillPendingSource),
    () => toValue(params.paginatedProductsLengthSource)
  ], ([previousLength, fetching, backfilling, length]) => {
    if (previousLength === null || fetching || backfilling) return;

    startLength.value = null;
    if (length > previousLength || params.currentPageRef.value <= 1) return;

    loadMoreIssueMessage.value = toValue(params.productsErrorSource) || toValue(params.productsPartialSource)
      ? "Не удалось загрузить дополнительные варианты. Уже найденные отели остаются на экране."
      : "Для следующей порции подходящих вариантов не нашлось. Уже найденные отели остаются на экране.";
    params.currentPageRef.value -= 1;
  }, { flush: "post" });

  const loadMoreSkeletonItems = computed(() => {
    if (!toValue(params.productsFetchingSource) || startLength.value === null) {
      return 0;
    }

    const visibleTargetCount = params.currentPageRef.value * pageSize;
    const remainingVisibleItems = Math.max(
      0,
      visibleTargetCount - toValue(params.paginatedProductsLengthSource)
    );
    const remainingItems = Math.max(0, toValue(params.totalProductsSource) - toValue(params.paginatedProductsLengthSource));
    return Math.min(pageSize, remainingVisibleItems, remainingItems);
  });

  const loadMoreButtonLabel = computed(() => {
    if (toValue(params.productsFetchingSource)) {
      return "Загрузка...";
    }

    return "Показать ещё";
  });

  function handleLoadMore() {
    if (startLength.value !== null || !toValue(params.canLoadMoreSource)) {
      return;
    }

    loadMoreIssueMessage.value = "";
    if (toValue(params.serverPageModeSource) ?? true) {
      startLength.value = toValue(params.paginatedProductsLengthSource);
    }

    params.currentPageRef.value += 1;
  }

  return {
    loadMoreIssueMessage,
    loadMoreSkeletonItems,
    loadMoreButtonLabel,
    handleLoadMore
  };
}
