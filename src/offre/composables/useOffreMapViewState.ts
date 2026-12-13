import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { B2COffer, B2CPriceSearchReference, B2CProduct } from "@/offre/api";
import { useOffreOfferTerms } from "@/offre/composables/useOffreOfferTerms";
import {
  buildBaseMapPoints,
  buildHotelIdSet,
  buildMapSearchPoints,
  buildPointsByHotelId,
  getMapReferenceValue,
  normalizeMapSearchValue,
  type OffreMapOverlayModel,
  type OffreMapSearchPoint
} from "@/offre/lib/offre-map";

interface OffreMapPointsStateParams {
  visibleProductsSource: MaybeRefOrGetter<B2CProduct[]>;
  hotelOffersByHotelIdSource: MaybeRefOrGetter<Map<string, B2COffer | null>>;
  loadingHotelIdsSource: MaybeRefOrGetter<Set<string>>;
  mapOfferModeSource: MaybeRefOrGetter<"package" | "hotel">;
  pricingModeSource?: MaybeRefOrGetter<unknown>;
  hostnameSource: MaybeRefOrGetter<string>;
  hotelSearchQuerySource: MaybeRefOrGetter<string>;
}

interface OffreMapOverlayStateParams {
  activeMapPointSource: MaybeRefOrGetter<OffreMapSearchPoint | null>;
  productReferenceSource: MaybeRefOrGetter<B2CPriceSearchReference>;
  selectedDepartureNameSource: MaybeRefOrGetter<string>;
}

export function useOffreMapPointsState(params: OffreMapPointsStateParams) {
  const baseMapPoints = computed(() => {
    return buildBaseMapPoints(toValue(params.visibleProductsSource));
  });

  const visibleMapPoints = computed<OffreMapSearchPoint[]>(() => {
    return buildMapSearchPoints({
      points: baseMapPoints.value,
      hotelOffersByHotelId: toValue(params.hotelOffersByHotelIdSource),
      loadingHotelIds: toValue(params.loadingHotelIdsSource),
      mapOfferMode: toValue(params.mapOfferModeSource),
      pricingMode: toValue(params.pricingModeSource),
      hostname: toValue(params.hostnameSource)
    });
  });

  // Price updates preserve the order and cardinality of baseMapPoints.
  const sortedIndices = computed(() => {
    const points = baseMapPoints.value;
    return points.map((_, index) => index).sort((a, b) => {
      return points[a].hotelName.localeCompare(points[b].hotelName, "ru-RU");
    });
  });

  const filteredIndices = computed(() => {
    const search = normalizeMapSearchValue(toValue(params.hotelSearchQuerySource));
    if (!search) return sortedIndices.value;

    const points = baseMapPoints.value;
    return sortedIndices.value.filter(index => normalizeMapSearchValue(points[index].hotelName).includes(search));
  });

  const sortedVisibleMapPoints = computed(() => sortedIndices.value.map(index => visibleMapPoints.value[index]));
  const searchFilteredMapPoints = computed(() => {
    if (filteredIndices.value === sortedIndices.value) return sortedVisibleMapPoints.value;
    return filteredIndices.value.map(index => visibleMapPoints.value[index]);
  });

  const visibleMapPointsByHotelId = computed(() => {
    return buildPointsByHotelId(visibleMapPoints.value);
  });

  const searchFilteredMapPointsByHotelId = computed(() => {
    return buildPointsByHotelId(searchFilteredMapPoints.value);
  });

  const searchFilteredHotelIds = computed(() => {
    return buildHotelIdSet(filteredIndices.value.map(index => baseMapPoints.value[index]));
  });

  const hasBaseMapPoints = computed(() => baseMapPoints.value.length > 0);

  return {
    baseMapPoints,
    visibleMapPoints,
    sortedVisibleMapPoints,
    searchFilteredMapPoints,
    visibleMapPointsByHotelId,
    searchFilteredMapPointsByHotelId,
    searchFilteredHotelIds,
    hasBaseMapPoints
  };
}

export function useOffreMapOverlayState(params: OffreMapOverlayStateParams) {
  const activeMapPointHotelStarCount = computed(() => {
    const hotelCategory = getMapReferenceValue<{ starCount?: number }>(
      toValue(params.productReferenceSource),
      "hotelCategories",
      toValue(params.activeMapPointSource)?.categoryKey
    );

    return Number(hotelCategory?.starCount) || 0;
  });

  const activeMapPointStarItems = computed<boolean[]>(() => {
    return Array.from({ length: activeMapPointHotelStarCount.value }, () => true);
  });

  const {
    terms: activeMapPointTerms
  } = useOffreOfferTerms({
    offer: () => toValue(params.activeMapPointSource)?.effectiveOffer ?? null,
    productReference: params.productReferenceSource,
    selectedDepartureName: params.selectedDepartureNameSource
  });

  const activeMapOverlayModel = computed<OffreMapOverlayModel | null>(() => {
    const activeMapPoint = toValue(params.activeMapPointSource);

    if (!activeMapPoint) {
      return null;
    }

    return {
      point: activeMapPoint,
      terms: activeMapPointTerms.value,
      starItems: activeMapPointStarItems.value
    };
  });

  return {
    activeMapPointHotelStarCount,
    activeMapPointStarItems,
    activeMapOverlayModel
  };
}
