import { nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { useOffreProductsBackfillState } from "@/offre/composables/useOffreProductsBackfillState";
import type { OffreRequestState } from "@/offre/types";

describe("useOffreProductsBackfillState", () => {
  it("requests more hotel batches until the visible page can contain five products", async () => {
    const queryPage = ref(1);
    const productsCount = ref(3);
    const productsDataUpdatedAt = ref(0);

    const state = useOffreProductsBackfillState({
      queryPageRef: queryPage,
      currentPageSource: ref(1),
      totalHotelsSource: ref(12),
      productsCountSource: productsCount,
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      requestStateSource: ref<OffreRequestState>("success"),
      productsErrorSource: ref(false),
      productsPartialSource: ref(false),
      activeRegionIdSource: ref("egypt"),
      pageSize: 5
    });

    productsDataUpdatedAt.value = 1;
    await nextTick();

    expect(queryPage.value).toBe(2);
    expect(state.backfillPending.value).toBe(true);

    productsCount.value = 5;
    productsDataUpdatedAt.value = 2;
    await nextTick();

    expect(queryPage.value).toBe(2);
    expect(state.backfillPending.value).toBe(false);
  });

  it("stops backfilling when all matched hotels have been queried", async () => {
    const queryPage = ref(1);
    const productsDataUpdatedAt = ref(0);

    const state = useOffreProductsBackfillState({
      queryPageRef: queryPage,
      currentPageSource: ref(1),
      totalHotelsSource: ref(5),
      productsCountSource: ref(3),
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      requestStateSource: ref<OffreRequestState>("success"),
      productsErrorSource: ref(false),
      productsPartialSource: ref(false),
      activeRegionIdSource: ref("egypt"),
      pageSize: 5
    });

    productsDataUpdatedAt.value = 1;
    await nextTick();

    expect(queryPage.value).toBe(1);
    expect(state.backfillPending.value).toBe(false);
  });

  it("continues backfilling after a partial batch response", async () => {
    const queryPage = ref(1);
    const productsDataUpdatedAt = ref(0);

    const state = useOffreProductsBackfillState({
      queryPageRef: queryPage,
      currentPageSource: ref(1),
      totalHotelsSource: ref(20),
      productsCountSource: ref(3),
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      requestStateSource: ref<OffreRequestState>("partial"),
      productsErrorSource: ref(false),
      productsPartialSource: ref(true),
      activeRegionIdSource: ref("egypt"),
      pageSize: 5
    });

    productsDataUpdatedAt.value = 1;
    await nextTick();

    expect(queryPage.value).toBe(2);
    expect(state.backfillPending.value).toBe(true);
  });

  it("continues from the cached effective outcome after the live query becomes idle", async () => {
    const queryPage = ref(1);
    const productsDataUpdatedAt = ref(0);
    const liveRequestState = ref<OffreRequestState>("success");
    const effectiveRequestState = ref<OffreRequestState>("success");

    const state = useOffreProductsBackfillState({
      queryPageRef: queryPage,
      currentPageSource: ref(1),
      totalHotelsSource: ref(20),
      productsCountSource: ref(3),
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      requestStateSource: effectiveRequestState,
      productsErrorSource: ref(false),
      productsPartialSource: ref(false),
      activeRegionIdSource: ref("egypt"),
      pageSize: 5
    });

    liveRequestState.value = "idle";
    productsDataUpdatedAt.value = 1;
    await nextTick();

    expect(liveRequestState.value).toBe("idle");
    expect(effectiveRequestState.value).toBe("success");
    expect(queryPage.value).toBe(2);
    expect(state.backfillPending.value).toBe(true);
  });
});
