import { computed, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import {
  useOffreProductsCacheController,
  useOffreProductsCacheState
} from "@/offre/composables/useOffreProductsCacheState";
import type { B2CPriceSearchReference, B2CProduct } from "@/offre/api";
import type { OffreHotelRuntimeEntry, OffreRequestState } from "@/offre/types";

function createHotel(id: string): OffreHotelRuntimeEntry {
  return {
    id,
    onlyhotel: false,
    usps: [],
    timeframes: [{
      key: "jun",
      searchFields: {
        beginDates: ["2026-06-01", "2026-06-30"],
        nights: [7]
      }
    }]
  };
}

function createProduct(id: string, amount: number): B2CProduct {
  return {
    hotel: { id, name: `Hotel ${id}` },
    offers: [{
      price: {
        amount
      }
    }]
  };
}

describe("useOffreProductsCacheState", () => {
  it("exposes fetch policy before explicitly connecting query state", () => {
    const controller = useOffreProductsCacheController({
      activeRegionIdSource: ref("region-a"),
      matchedHotelsSource: ref([createHotel("101")]),
      visibleMatchedHotelsSource: ref([createHotel("101")]),
      isListPageModeSource: ref(true)
    });

    expect(controller.shouldFetchRegionProducts.value).toBe(true);

    const state = controller.connectQueryState({
      productsListSource: ref<B2CProduct[]>([]),
      productReferenceSource: ref<B2CPriceSearchReference>({}),
      requestStateSource: ref<OffreRequestState>("idle"),
      productsErrorSource: ref(false),
      noMatchedProductsSource: ref(false),
      queriedHotelIdsSource: ref<string[]>([]),
      productsDataUpdatedAtSource: ref(0),
      productsFetchingSource: ref(false)
    });

    expect(state.shouldFetchRegionProducts).toBe(controller.shouldFetchRegionProducts);
    expect(state.regionProductsSource.value).toEqual([]);
  });

  it("merges fetched products into cache and exposes region and map slices", async () => {
    const activeRegionId = ref("region-a");
    const matchedHotels = ref([createHotel("101"), createHotel("202")]);
    const visibleMatchedHotels = ref([createHotel("101")]);
    const productsList = ref<B2CProduct[]>([]);
    const productReference = ref<B2CPriceSearchReference>({});
    const requestState = ref<OffreRequestState>("idle");
    const productsError = ref(false);
    const noMatchedProducts = ref(false);
    const queriedHotelIds = ref<string[]>([]);
    const productsDataUpdatedAt = ref(0);
    const productsFetching = ref(false);
    const resetSignal = ref(0);

    const state = useOffreProductsCacheState({
      activeRegionIdSource: activeRegionId,
      matchedHotelsSource: matchedHotels,
      visibleMatchedHotelsSource: visibleMatchedHotels,
      productsListSource: productsList,
      productReferenceSource: productReference,
      requestStateSource: requestState,
      productsErrorSource: productsError,
      noMatchedProductsSource: noMatchedProducts,
      queriedHotelIdsSource: queriedHotelIds,
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      productsFetchingSource: productsFetching,
      isListPageModeSource: computed(() => true),
      resetSignalSource: resetSignal
    });

    productsList.value = [createProduct("101", 500), createProduct("202", 700)];
    productReference.value = { meals: { ai: { name: "AI" } } };
    requestState.value = "success";
    queriedHotelIds.value = ["101", "202"];
    productsDataUpdatedAt.value = 1;
    await nextTick();

    expect(state.regionProductsSource.value).toHaveLength(1);
    expect(state.mapProductsSource.value).toHaveLength(2);
    expect(state.productReferenceSource.value.meals).toEqual({ ai: { name: "AI" } });
    expect(state.shouldFetchRegionProducts.value).toBe(true);

    productsFetching.value = true;
    await nextTick();
    productsFetching.value = false;
    await nextTick();

    expect(state.shouldFetchRegionProducts.value).toBe(false);
    expect(state.hasBootstrappedActiveRegion.value).toBe(true);
  });

  it("removes offers absent from a successful refresh and preserves offers from other searches", async () => {
    const hotels = [createHotel("101"), createHotel("202")];
    const productsList = ref([createProduct("101", 500), createProduct("202", 700)]);
    const requestState = ref<OffreRequestState>("success");
    const queriedHotelIds = ref(["101", "202"]);
    const productsDataUpdatedAt = ref(1);
    const state = useOffreProductsCacheState({
      activeRegionIdSource: "region-a",
      matchedHotelsSource: hotels,
      visibleMatchedHotelsSource: hotels,
      isListPageModeSource: false,
      productsListSource: productsList,
      productReferenceSource: {},
      requestStateSource: requestState,
      productsErrorSource: false,
      noMatchedProductsSource: false,
      queriedHotelIdsSource: queriedHotelIds,
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      productsFetchingSource: false
    });

    queriedHotelIds.value = ["101"];
    productsList.value = [];
    requestState.value = "partial";
    productsDataUpdatedAt.value = 2;
    await nextTick();
    expect(state.regionProductsSource.value.map((product) => product.hotel?.id)).toEqual(["101", "202"]);

    requestState.value = "success";
    productsDataUpdatedAt.value = 3;
    await nextTick();
    expect(state.regionProductsSource.value.map((product) => product.hotel?.id)).toEqual(["202"]);
  });

  it("keeps newly visible hotels fetchable until the expanded query returns data", async () => {
    const resetSignalSource = ref(0);
    const firstHotel = createHotel("101");
    const secondHotel = createHotel("202");
    const visibleMatchedHotels = ref([firstHotel]);
    const productsList = ref<B2CProduct[]>([createProduct("101", 500)]);
    const queriedHotelIds = ref(["101"]);
    const productsDataUpdatedAt = ref(1);
    const productsFetching = ref(true);

    const state = useOffreProductsCacheState({
      resetSignalSource,
      activeRegionIdSource: ref("region-a"),
      matchedHotelsSource: ref([firstHotel, secondHotel]),
      visibleMatchedHotelsSource: visibleMatchedHotels,
      productsListSource: productsList,
      productReferenceSource: computed(() => ({})),
      requestStateSource: computed<OffreRequestState>(() => "success"),
      productsErrorSource: computed(() => false),
      noMatchedProductsSource: computed(() => false),
      queriedHotelIdsSource: queriedHotelIds,
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      productsFetchingSource: productsFetching,
      isListPageModeSource: computed(() => true)
    });

    await nextTick();
    productsFetching.value = false;
    await nextTick();

    expect(state.shouldFetchRegionProducts.value).toBe(false);

    visibleMatchedHotels.value = [firstHotel, secondHotel];
    queriedHotelIds.value = ["101", "202"];
    await nextTick();

    expect(state.shouldFetchRegionProducts.value).toBe(true);

    productsList.value = [createProduct("101", 500), createProduct("202", 700)];
    productsDataUpdatedAt.value = 2;
    await nextTick();

    expect(state.regionProductsSource.value).toHaveLength(2);
    expect(state.shouldFetchRegionProducts.value).toBe(false);

    resetSignalSource.value++;
    await nextTick();
    expect(state.shouldFetchRegionProducts.value).toBe(true);
  });

  it("falls back to cached regional outcome when live request state is idle", async () => {
    const activeRegionId = ref("region-a");
    const matchedHotels = ref([createHotel("101")]);
    const visibleMatchedHotels = ref([createHotel("101")]);
    const requestState = ref<OffreRequestState>("success");
    const productsError = ref(false);
    const noMatchedProducts = ref(true);

    const state = useOffreProductsCacheState({
      activeRegionIdSource: activeRegionId,
      matchedHotelsSource: matchedHotels,
      visibleMatchedHotelsSource: visibleMatchedHotels,
      productsListSource: computed(() => []),
      productReferenceSource: computed(() => ({})),
      requestStateSource: requestState,
      productsErrorSource: productsError,
      noMatchedProductsSource: noMatchedProducts,
      queriedHotelIdsSource: computed(() => []),
      productsDataUpdatedAtSource: computed(() => 0),
      productsFetchingSource: computed(() => false),
      isListPageModeSource: computed(() => true)
    });

    await nextTick();

    requestState.value = "idle";
    noMatchedProducts.value = false;
    await nextTick();

    expect(state.effectiveRequestState.value).toBe("success");
    expect(state.effectiveNoMatchedProducts.value).toBe(true);
    expect(state.effectiveProductsError.value).toBe(false);
  });

  it("reuses cached products when switching back to a previously bootstrapped region", async () => {
    const activeRegionId = ref("region-a");
    const matchedHotels = ref([createHotel("101")]);
    const visibleMatchedHotels = ref([createHotel("101")]);
    const productsList = ref<B2CProduct[]>([]);
    const requestState = ref<OffreRequestState>("idle");
    const queriedHotelIds = ref<string[]>([]);
    const productsDataUpdatedAt = ref(0);
    const productsFetching = ref(false);

    const state = useOffreProductsCacheState({
      activeRegionIdSource: activeRegionId,
      matchedHotelsSource: matchedHotels,
      visibleMatchedHotelsSource: visibleMatchedHotels,
      productsListSource: productsList,
      productReferenceSource: computed(() => ({})),
      requestStateSource: requestState,
      productsErrorSource: computed(() => false),
      noMatchedProductsSource: computed(() => false),
      queriedHotelIdsSource: queriedHotelIds,
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      productsFetchingSource: productsFetching,
      isListPageModeSource: computed(() => true)
    });

    productsFetching.value = true;
    productsList.value = [createProduct("101", 500)];
    queriedHotelIds.value = ["101"];
    requestState.value = "success";
    productsDataUpdatedAt.value = 1;
    await nextTick();

    productsFetching.value = false;
    await nextTick();

    expect(state.shouldFetchRegionProducts.value).toBe(false);
    expect(state.hasBootstrappedActiveRegion.value).toBe(true);
    expect(state.regionProductsSource.value).toHaveLength(1);

    activeRegionId.value = "region-b";
    matchedHotels.value = [createHotel("202")];
    visibleMatchedHotels.value = [createHotel("202")];
    productsFetching.value = true;
    productsList.value = [createProduct("202", 700)];
    queriedHotelIds.value = ["202"];
    productsDataUpdatedAt.value = 2;
    await nextTick();

    productsFetching.value = false;
    await nextTick();

    expect(state.regionProductsSource.value).toHaveLength(1);
    expect(state.regionProductsSource.value[0]?.hotel?.id).toBe("202");

    activeRegionId.value = "region-a";
    matchedHotels.value = [createHotel("101")];
    visibleMatchedHotels.value = [createHotel("101")];
    requestState.value = "idle";
    queriedHotelIds.value = [];
    await nextTick();

    expect(state.regionProductsSource.value).toHaveLength(1);
    expect(state.regionProductsSource.value[0]?.hotel?.id).toBe("101");
    expect(state.shouldFetchRegionProducts.value).toBe(false);
    expect(state.hasBootstrappedActiveRegion.value).toBe(true);
  });

  it("preserves cached products while surfacing a later regional error", async () => {
    const activeRegionId = ref("region-a");
    const matchedHotels = ref([createHotel("101")]);
    const visibleMatchedHotels = ref([createHotel("101")]);
    const productsList = ref<B2CProduct[]>([]);
    const requestState = ref<OffreRequestState>("idle");
    const productsError = ref(false);
    const queriedHotelIds = ref<string[]>([]);
    const productsDataUpdatedAt = ref(0);
    const productsFetching = ref(false);

    const state = useOffreProductsCacheState({
      activeRegionIdSource: activeRegionId,
      matchedHotelsSource: matchedHotels,
      visibleMatchedHotelsSource: visibleMatchedHotels,
      productsListSource: productsList,
      productReferenceSource: computed(() => ({})),
      requestStateSource: requestState,
      productsErrorSource: productsError,
      noMatchedProductsSource: computed(() => false),
      queriedHotelIdsSource: queriedHotelIds,
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      productsFetchingSource: productsFetching,
      isListPageModeSource: computed(() => true)
    });

    productsFetching.value = true;
    productsList.value = [createProduct("101", 500)];
    queriedHotelIds.value = ["101"];
    requestState.value = "success";
    productsDataUpdatedAt.value = 1;
    await nextTick();

    productsFetching.value = false;
    await nextTick();

    expect(state.regionProductsSource.value).toHaveLength(1);
    expect(state.effectiveProductsError.value).toBe(false);

    requestState.value = "error";
    productsError.value = true;
    await nextTick();

    expect(state.regionProductsSource.value).toHaveLength(1);
    expect(state.effectiveProductsError.value).toBe(true);
    expect(state.effectiveRequestState.value).toBe("error");
  });

  it("does not mark queried hotels as fetched after a partial response", async () => {
    const activeRegionId = ref("region-a");
    const matchedHotels = ref([createHotel("101"), createHotel("202")]);
    const visibleMatchedHotels = ref([createHotel("101"), createHotel("202")]);
    const productsList = ref<B2CProduct[]>([createProduct("101", 500)]);
    const requestState = ref<OffreRequestState>("partial");
    const queriedHotelIds = ref<string[]>(["101", "202"]);
    const productsFetching = ref(true);

    const state = useOffreProductsCacheState({
      activeRegionIdSource: activeRegionId,
      matchedHotelsSource: matchedHotels,
      visibleMatchedHotelsSource: visibleMatchedHotels,
      productsListSource: productsList,
      productReferenceSource: computed(() => ({})),
      requestStateSource: requestState,
      productsErrorSource: computed(() => false),
      noMatchedProductsSource: computed(() => false),
      queriedHotelIdsSource: queriedHotelIds,
      productsDataUpdatedAtSource: computed(() => 1),
      productsFetchingSource: productsFetching,
      isListPageModeSource: computed(() => true)
    });

    productsFetching.value = false;
    await nextTick();

    expect(state.regionProductsSource.value).toHaveLength(1);
    expect(state.shouldFetchRegionProducts.value).toBe(true);
    expect(state.hasBootstrappedActiveRegion.value).toBe(false);
  });

  it("clears all cached state when the reset signal changes", async () => {
    const resetSignal = ref(0);
    const productsList = ref<B2CProduct[]>([]);
    const productReference = ref<B2CPriceSearchReference>({});
    const requestState = ref<OffreRequestState>("idle");
    const queriedHotelIds = ref<string[]>([]);
    const productsDataUpdatedAt = ref(0);
    const productsFetching = ref(false);

    const state = useOffreProductsCacheState({
      activeRegionIdSource: computed(() => "region-a"),
      matchedHotelsSource: computed(() => [createHotel("101")]),
      visibleMatchedHotelsSource: computed(() => [createHotel("101")]),
      productsListSource: productsList,
      productReferenceSource: productReference,
      requestStateSource: requestState,
      productsErrorSource: computed(() => false),
      noMatchedProductsSource: computed(() => false),
      queriedHotelIdsSource: queriedHotelIds,
      productsDataUpdatedAtSource: productsDataUpdatedAt,
      productsFetchingSource: productsFetching,
      isListPageModeSource: computed(() => true),
      resetSignalSource: resetSignal
    });

    productsFetching.value = true;
    productsList.value = [createProduct("101", 500)];
    productReference.value = { meals: { ai: { name: "AI" } } };
    queriedHotelIds.value = ["101"];
    requestState.value = "success";
    productsDataUpdatedAt.value = 1;
    await nextTick();

    productsFetching.value = false;
    await nextTick();

    expect(state.regionProductsSource.value).toHaveLength(1);
    expect(state.productReferenceSource.value.meals).toEqual({ ai: { name: "AI" } });
    expect(state.shouldFetchRegionProducts.value).toBe(false);

    resetSignal.value += 1;
    requestState.value = "idle";
    queriedHotelIds.value = [];
    productsList.value = [];
    productReference.value = {};
    await nextTick();

    expect(state.regionProductsSource.value).toEqual([]);
    expect(state.mapProductsSource.value).toEqual([]);
    expect(state.productReferenceSource.value).toEqual({});
    expect(state.shouldFetchRegionProducts.value).toBe(true);
    expect(state.hasBootstrappedActiveRegion.value).toBe(false);
  });
});
