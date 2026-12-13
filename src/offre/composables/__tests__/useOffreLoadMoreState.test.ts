import { computed, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { useOffreLoadMoreState } from "@/offre/composables/useOffreLoadMoreState";

describe("useOffreLoadMoreState", () => {
  it("increments the page and exposes loading helpers for a pending load more", async () => {
    const currentPage = ref(1);
    const canLoadMore = ref(true);
    const totalProducts = ref(12);
    const paginatedProductsLength = ref(5);
    const productsFetching = ref(false);
    const productsError = ref(false);
    const productsPartial = ref(false);

    const state = useOffreLoadMoreState({
      currentPageRef: currentPage,
      canLoadMoreSource: canLoadMore,
      totalProductsSource: totalProducts,
      paginatedProductsLengthSource: paginatedProductsLength,
      productsFetchingSource: productsFetching,
      productsErrorSource: productsError,
      productsPartialSource: productsPartial,
      pageSize: 5
    });

    state.handleLoadMore();
    expect(currentPage.value).toBe(2);

    productsFetching.value = true;
    await nextTick();

    expect(state.loadMoreButtonLabel.value).toBe("Загрузка...");
    expect(state.loadMoreSkeletonItems.value).toBe(5);
  });

  it("keeps new offers from a partial last page and shows loading while pending", async () => {
    const page = ref(1);
    const length = ref(5);
    const fetching = ref(false);
    const partial = ref(false);
    const state = useOffreLoadMoreState({
      currentPageRef: page,
      canLoadMoreSource: () => page.value < 2,
      totalProductsSource: 9,
      paginatedProductsLengthSource: length,
      productsFetchingSource: fetching,
      productsErrorSource: false,
      productsPartialSource: partial
    });

    state.handleLoadMore();
    fetching.value = true;
    await nextTick();
    expect(state.loadMoreSkeletonItems.value).toBe(4);
    partial.value = true;
    fetching.value = false;
    length.value = 7;
    await nextTick();
    expect(page.value).toBe(2);
    expect(state.loadMoreIssueMessage.value).toBe("");
    expect(state.loadMoreSkeletonItems.value).toBe(0);
  });

  it("does not roll back a different region when a pending search ends", async () => {
    const page = ref(1);
    const region = ref("a");
    const fetching = ref(true);
    const state = useOffreLoadMoreState({
      currentPageRef: page, activeRegionIdSource: region, canLoadMoreSource: true,
      totalProductsSource: 20, paginatedProductsLengthSource: 5,
      productsFetchingSource: fetching, productsErrorSource: true
    });
    state.handleLoadMore();
    await nextTick();
    region.value = "b";
    page.value = 3;
    fetching.value = false;
    await nextTick();
    expect(page.value).toBe(3);
    expect(state.loadMoreIssueMessage.value).toBe("");
  });

  it("rolls back the page and shows a warning when the next batch fails", async () => {
    const currentPage = ref(1);
    const productsFetching = ref(false);
    const productsError = ref(false);
    const productsPartial = ref(false);

    const state = useOffreLoadMoreState({
      currentPageRef: currentPage,
      canLoadMoreSource: computed(() => true),
      totalProductsSource: computed(() => 10),
      paginatedProductsLengthSource: computed(() => 5),
      productsFetchingSource: productsFetching,
      productsErrorSource: productsError,
      productsPartialSource: productsPartial,
      pageSize: 5
    });

    productsFetching.value = true;
    state.handleLoadMore();
    await nextTick();

    productsError.value = true;
    productsFetching.value = false;
    await nextTick();

    expect(currentPage.value).toBe(1);
    expect(state.loadMoreIssueMessage.value).toContain("Не удалось загрузить");
  });

  it("rolls back the page when a partial load-more response adds no new visible products", async () => {
    const currentPage = ref(1);
    const paginatedProductsLength = ref(5);
    const productsFetching = ref(false);
    const productsPartial = ref(false);

    const state = useOffreLoadMoreState({
      currentPageRef: currentPage,
      canLoadMoreSource: computed(() => true),
      totalProductsSource: computed(() => 10),
      paginatedProductsLengthSource: paginatedProductsLength,
      productsFetchingSource: productsFetching,
      productsErrorSource: computed(() => false),
      productsPartialSource: productsPartial,
      pageSize: 5
    });

    productsFetching.value = true;
    state.handleLoadMore();
    await nextTick();

    productsPartial.value = true;
    productsFetching.value = false;
    await nextTick();

    expect(currentPage.value).toBe(1);
    expect(state.loadMoreIssueMessage.value).toContain("Не удалось загрузить");
  });

  it("keeps the requested page while more hotel candidates can fill it", async () => {
    const currentPage = ref(2);
    const productsFetching = ref(true);
    const backfillPending = ref(true);

    const state = useOffreLoadMoreState({
      currentPageRef: currentPage,
      canLoadMoreSource: computed(() => true),
      totalProductsSource: computed(() => 20),
      paginatedProductsLengthSource: computed(() => 8),
      productsFetchingSource: productsFetching,
      productsErrorSource: computed(() => false),
      productsPartialSource: computed(() => false),
      backfillPendingSource: backfillPending,
      pageSize: 5
    });

    state.handleLoadMore();
    productsFetching.value = false;
    await nextTick();

    expect(currentPage.value).toBe(3);
    expect(state.loadMoreIssueMessage.value).toBe("");

    productsFetching.value = true;
    await nextTick();

    expect(state.loadMoreSkeletonItems.value).toBe(5);
  });
});
