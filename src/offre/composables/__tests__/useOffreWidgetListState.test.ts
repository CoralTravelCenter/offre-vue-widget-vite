import { nextTick, ref } from "vue";
import { expect, it } from "vitest";
import { useOffreRegionPagingState } from "@/offre/composables/useOffreRegionPagingState";
import { useOffreWidgetListState } from "@/offre/composables/useOffreWidgetListState";

it("keeps page and hotel choices across map and region switches until a new search", async () => {
  const region = ref("a");
  const reset = ref(0);
  const products = ref([{ hotel: { id: "101" } }]);
  const total = ref(15);
  const { currentPage } = useOffreRegionPagingState({ activeRegionIdSource: region, resetSignalSource: reset });
  const list = useOffreWidgetListState({
    productsSource: products, totalItemsSource: total, currentPageRef: currentPage, resetSignalSource: reset
  });
  list.setHotelTourType("101", "hotel");
  currentPage.value = 3;
  await nextTick();
  list.viewMode.value = "map";
  total.value = 1;
  await nextTick();
  expect(currentPage.value).toBe(3);
  list.viewMode.value = "list";
  total.value = 15;
  await nextTick();
  region.value = "b";
  products.value = [{ hotel: { id: "202" } }];
  await nextTick();
  expect(currentPage.value).toBe(1);
  list.setHotelTourType("202", "package");
  region.value = "a";
  products.value = [{ hotel: { id: "101" } }];
  await nextTick();
  expect(currentPage.value).toBe(3);
  expect(list.tourTypeByHotelId.value).toEqual({ "101": "hotel", "202": "package" });
  reset.value++;
  await nextTick();
  expect(currentPage.value).toBe(1);
  expect(list.tourTypeByHotelId.value).toEqual({});
});
