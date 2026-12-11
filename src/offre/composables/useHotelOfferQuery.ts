import { useQuery } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { B2COffer, B2CProductHotel } from "@/offre/api";
import { buildHotelOfferSearchCriterias } from "@/offre/lib/hotel-offer";
import type { NormalizedOffreWidgetOptions } from "@/offre/lib/payload";
import { createHotelOfferQueryOptions, offreQueryPersisters } from "@/offre/query";

export function useHotelOfferQuery(params: {
  hotelSource: MaybeRefOrGetter<B2CProductHotel | undefined>;
  packageOfferSource: MaybeRefOrGetter<B2COffer | null>;
  searchOptionsSource: MaybeRefOrGetter<NormalizedOffreWidgetOptions>;
  enabledSource: MaybeRefOrGetter<boolean>;
}) {
  const searchCriterias = computed(() => {
    return buildHotelOfferSearchCriterias({
      hotel: toValue(params.hotelSource),
      packageOffer: toValue(params.packageOfferSource),
      searchOptions: toValue(params.searchOptionsSource)
    });
  });

  const hotelOfferQuery = useQuery(computed(() => {
    const criteria = toValue(params.enabledSource) ? searchCriterias.value : null;
    return {
      ...createHotelOfferQueryOptions(criteria),
      persister: offreQueryPersisters.hotelOffer.persisterFn
    };
  }));

  return {
    searchCriterias,
    hotelOfferQuery,
    hotelOffer: computed(() => hotelOfferQuery.data.value ?? null)
  };
}
