import { computed, toValue, watch, type MaybeRefOrGetter, type Ref } from "vue";
import type { OffreRequestState } from "@/offre/types";

export function useOffreProductsBackfillState(params: {
  queryPageRef: Ref<number>;
  currentPageSource: MaybeRefOrGetter<number>;
  totalHotelsSource: MaybeRefOrGetter<number>;
  productsCountSource: MaybeRefOrGetter<number>;
  productsDataUpdatedAtSource: MaybeRefOrGetter<number>;
  requestStateSource: MaybeRefOrGetter<OffreRequestState>;
  productsErrorSource: MaybeRefOrGetter<boolean>;
  productsPartialSource: MaybeRefOrGetter<boolean>;
  activeRegionIdSource: MaybeRefOrGetter<string>;
  enabledSource?: MaybeRefOrGetter<boolean>;
  resetSignalSource?: MaybeRefOrGetter<unknown>;
  pageSize: number;
}) {
  const enabled = computed(() => toValue(params.enabledSource) ?? true);
  const targetProductsCount = computed(() => {
    return Math.min(
      Math.max(1, Number(toValue(params.currentPageSource)) || 1) * params.pageSize,
      Math.max(0, Number(toValue(params.totalHotelsSource)) || 0)
    );
  });
  const queriedHotelsCount = computed(() => {
    return Math.min(
      params.queryPageRef.value * params.pageSize,
      Math.max(0, Number(toValue(params.totalHotelsSource)) || 0)
    );
  });
  const backfillPending = computed(() => {
    const requestState = toValue(params.requestStateSource);

    return enabled.value
      && (requestState === "success" || requestState === "partial")
      && !toValue(params.productsErrorSource)
      && toValue(params.productsCountSource) < targetProductsCount.value
      && queriedHotelsCount.value < toValue(params.totalHotelsSource);
  });

  watch([
    () => toValue(params.activeRegionIdSource),
    () => toValue(params.resetSignalSource)
  ], () => {
    params.queryPageRef.value = Math.max(1, Number(toValue(params.currentPageSource)) || 1);
  }, { immediate: true, flush: "post" });

  watch(() => toValue(params.currentPageSource), (currentPage) => {
    if (!enabled.value) {
      return;
    }

    params.queryPageRef.value = Math.max(
      params.queryPageRef.value,
      Math.max(1, Number(currentPage) || 1)
    );
  });

  watch(() => toValue(params.productsDataUpdatedAtSource), (dataUpdatedAt) => {
    if (dataUpdatedAt > 0 && backfillPending.value) {
      params.queryPageRef.value += 1;
    }
  }, { immediate: true, flush: "post" });

  return {
    targetProductsCount,
    queriedHotelsCount,
    backfillPending
  };
}
