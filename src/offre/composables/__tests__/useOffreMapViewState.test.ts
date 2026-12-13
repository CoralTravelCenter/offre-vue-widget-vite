import { describe, expect, it } from "vitest";
import { computed, ref } from "vue";
import { useOffreMapOverlayState, useOffreMapPointsState } from "@/offre/composables/useOffreMapViewState";
import { useOffreOfferPricing } from "@/offre/composables/useOffreOfferPricing";
import type { B2COffer, B2CPriceSearchReference, B2CProduct } from "@/offre/api";
import type { OffreMapSearchPoint } from "@/offre/lib/offre-map";

function createProduct(id: number, name: string): B2CProduct {
  return {
    hotel: {
      id,
      name,
      categoryKey: "5",
      coordinates: {
        latitude: "27.2",
        longitude: "33.8"
      }
    },
    offers: [{
      price: { amount: 120000 },
      stayNights: 7,
      rooms: [{ passengers: [{ passengerType: 0, age: 20 }] }]
    }]
  };
}

function createState(overrides: {
  visibleProducts?: B2CProduct[];
  hotelSearchQuery?: string;
  activeMapPoint?: OffreMapSearchPoint | null;
  productReference?: B2CPriceSearchReference;
  loadingHotelIds?: Set<string>;
  hotelOffers?: Map<string, B2COffer | null>;
  mapOfferMode?: "package" | "hotel";
  pricingMode?: "default" | "per-person" | "per-night";
} = {}) {
  const points = useOffreMapPointsState({
    visibleProductsSource: ref(overrides.visibleProducts ?? []),
    hotelOffersByHotelIdSource: ref(overrides.hotelOffers ?? new Map()),
    loadingHotelIdsSource: ref(overrides.loadingHotelIds ?? new Set()),
    mapOfferModeSource: ref(overrides.mapOfferMode ?? "package"),
    pricingModeSource: ref(overrides.pricingMode ?? "default"),
    hostnameSource: ref("example.com"),
    hotelSearchQuerySource: ref(overrides.hotelSearchQuery ?? "")
  });
  const overlay = useOffreMapOverlayState({
    activeMapPointSource: computed(() => overrides.activeMapPoint ?? null),
    productReferenceSource: ref(overrides.productReference ?? {}),
    selectedDepartureNameSource: ref("Москва")
  });
  return { ...points, ...overlay };
}

describe("useOffreMapViewState", () => {
  it("sorts and filters visible map points by normalized hotel search", () => {
    const state = createState({
      visibleProducts: [
        createProduct(10, "Бета Резорт"),
        createProduct(20, "Альфа Отель")
      ],
      hotelSearchQuery: "альфа"
    });

    expect(state.sortedVisibleMapPoints.value.map((point) => point.hotelName)).toEqual([
      "Альфа Отель",
      "Бета Резорт"
    ]);
    expect(state.searchFilteredMapPoints.value.map((point) => point.hotelId)).toEqual(["20"]);
    expect(state.searchFilteredHotelIds.value.has("20")).toBe(true);
  });

  it("keeps filtered IDs stable while updating loading state and prices", () => {
    const loading = ref(new Set(["20"]));
    const offers = ref(new Map<string, B2COffer | null>());
    const search = ref("альфа");
    const state = useOffreMapPointsState({
      visibleProductsSource: [createProduct(10, "Бета"), createProduct(20, "Альфа")],
      loadingHotelIdsSource: loading,
      hotelOffersByHotelIdSource: offers,
      mapOfferModeSource: "hotel",
      hostnameSource: "example.com",
      hotelSearchQuerySource: search
    });
    const ids = state.searchFilteredHotelIds.value;
    expect(state.searchFilteredMapPoints.value[0].isLoadingPrice).toBe(true);
    loading.value.clear();
    offers.value.set("20", { price: { amount: 75000 } });
    expect(state.searchFilteredMapPoints.value[0]).toMatchObject({
      hotelId: "20", isLoadingPrice: false, currentPriceValue: 75000
    });
    expect(state.searchFilteredHotelIds.value).toBe(ids);
    search.value = "бета";
    expect([...state.searchFilteredHotelIds.value]).toEqual(["10"]);
  });

  it("builds active overlay model with stars from reference", () => {
    const baseState = createState({
      visibleProducts: [createProduct(10, "Альфа Отель")]
    });
    const activeMapPoint = baseState.visibleMapPoints.value[0] ?? null;
    const state = createState({
      activeMapPoint,
      productReference: {
        hotelCategories: {
          5: { starCount: 5 }
        }
      }
    });

    expect(state.activeMapPointHotelStarCount.value).toBe(5);
    expect(state.activeMapPointStarItems.value).toHaveLength(5);
    expect(state.activeMapOverlayModel.value?.point.hotelId).toBe("10");
  });

  it("does not show package prices or links for empty and unrequested hotel offers", () => {
    const visibleProducts = [createProduct(10, "Альфа Отель"), createProduct(20, "Бета Резорт")];
    visibleProducts[0].offers![0].link = { redirectionUrl: "https://example.com/package" };
    const state = createState({
      visibleProducts,
      hotelOffers: new Map([["10", null]]),
      mapOfferMode: "hotel"
    });

    const [empty, unrequested] = state.visibleMapPoints.value;
    expect(empty).toMatchObject({
      hasNoHotelOffer: true,
      effectiveOffer: null,
      currentPriceLabel: "",
      offerHref: "#"
    });
    expect(unrequested).toMatchObject({
      hasNoHotelOffer: false,
      effectiveOffer: null,
      currentPriceLabel: "",
      offerHref: "#"
    });
  });

  it.each([
    ["default", 120000, 150000],
    ["per-person", 40000, 50000],
    ["per-night", 20000, 25000]
  ] as const)("uses the same %s pricing in the list and on the map", (pricingMode, current, old) => {
    const product = createProduct(10, "Альфа Отель");
    const offer = product.offers![0];
    offer.price = { amount: 120000, oldAmount: 150000 };
    offer.stayNights = 6;
    offer.rooms = [
      { passengers: [
        { passengerType: 0, age: 20 },
        { passengerType: 0, age: 20 },
        { passengerType: 1, age: 8 }
      ] },
      { passengers: [{ passengerType: 0, age: 30 }] }
    ];
    const list = useOffreOfferPricing({ offer, pricingMode });
    const map = createState({ visibleProducts: [product], pricingMode });

    expect(list.currentPriceValue.value).toBe(current);
    expect(list.oldPriceValue.value).toBe(old);
    if (pricingMode === "per-person") expect(list.priceSuffix.value).toBe("на человека");
    expect(map.visibleMapPoints.value[0]).toMatchObject({
      currentPriceValue: current,
      priceSuffix: list.priceSuffix.value
    });
  });

  it("marks hotel-mode points as loading until hotel-specific offers resolve", () => {
    const state = createState({
      visibleProducts: [createProduct(10, "Альфа Отель")],
      mapOfferMode: "hotel",
      loadingHotelIds: new Set(["10"])
    });

    expect(state.visibleMapPoints.value[0]?.isLoadingPrice).toBe(true);
    expect(state.visibleMapPoints.value[0]?.currentPriceLabel).toBe("");
  });
});
