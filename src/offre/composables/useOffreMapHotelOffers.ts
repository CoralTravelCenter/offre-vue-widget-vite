import { useQueries } from "@tanstack/vue-query";
import { computed, ref, toValue, type MaybeRefOrGetter } from "vue";
import type { B2COffer, B2CProduct } from "@/offre/api";
import { buildHotelOfferSearchCriterias } from "@/offre/lib/hotel-offer";
import type { NormalizedOffreWidgetOptions } from "@/offre/lib/payload";
import { getPrimaryMapOffer } from "@/offre/lib/offre-map";
import { createHotelOfferQueryOptions } from "@/offre/query";

export function useOffreMapHotelOffers(params: {
  products: MaybeRefOrGetter<B2CProduct[]>;
  searchOptions: MaybeRefOrGetter<NormalizedOffreWidgetOptions>;
  requestedHotelIds: MaybeRefOrGetter<string[]>;
}) {
  const mapOfferMode = ref<"package" | "hotel">("package");
  const requestedHotels = computed(() => {
    if (mapOfferMode.value !== "hotel") {
      return [];
    }

    const productsByHotelId = new Map(toValue(params.products).map((product, index) => {
      return [String(product.hotel?.id ?? product.hotel?.name ?? index), product] as const;
    }));
    const searchOptions = toValue(params.searchOptions);

    return toValue(params.requestedHotelIds).flatMap((hotelId) => {
      const product = productsByHotelId.get(hotelId);
      if (!product) {
        return [];
      }

      return [{
        hotelId,
        criteria: buildHotelOfferSearchCriterias({
          hotel: product.hotel,
          packageOffer: getPrimaryMapOffer(product),
          searchOptions
        })
      }];
    });
  });
  const hotelQueries = computed(() => requestedHotels.value.flatMap(({ hotelId, criteria }) => {
    if (!criteria) {
      return [];
    }

    return [{ hotelId, options: createHotelOfferQueryOptions(criteria) }];
  }));
  const queryResults = useQueries({
    queries: computed(() => hotelQueries.value.map(({ options }) => options))
  });

  const hotelOffersByHotelId = computed(() => {
    const offers = new Map<string, B2COffer | null>();
    for (const { hotelId, criteria } of requestedHotels.value) {
      if (!criteria) {
        offers.set(hotelId, null);
      }
    }

    hotelQueries.value.forEach(({ hotelId }, index) => {
      const result = queryResults.value[index];
      if (result?.isSuccess) {
        offers.set(hotelId, result.data);
      }
    });
    return offers;
  });
  const loadingHotelIds = computed(() => {
    return new Set(hotelQueries.value.flatMap(({ hotelId }, index) => {
      const result = queryResults.value[index];
      return result?.isPending && result.isFetching ? [hotelId] : [];
    }));
  });
  const mapOfferLoading = computed(() => loadingHotelIds.value.size > 0);

  return { mapOfferMode, hotelOffersByHotelId, loadingHotelIds, mapOfferLoading };
}
