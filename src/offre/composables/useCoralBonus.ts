import { computed, shallowRef, toValue, watch, type MaybeRefOrGetter } from "vue";
import type { B2COffer, B2CProductHotel } from "@/offre/api";
import { calculateCoralBonus, type CoralBonusInfo } from "@/offre/lib/coral-bonus";
import type { OffreTourType } from "@/offre/types";
import type { BrandKey } from "@/brands/types";

export function useCoralBonus(params: {
  brandKey: MaybeRefOrGetter<BrandKey>;
  hotel: MaybeRefOrGetter<B2CProductHotel | undefined>;
  offer: MaybeRefOrGetter<B2COffer | null>;
  hotelStarCount: MaybeRefOrGetter<number>;
  currentPriceValue: MaybeRefOrGetter<number>;
  tourType: MaybeRefOrGetter<OffreTourType>;
  isHotelOnly: MaybeRefOrGetter<boolean>;
}) {
  const cashbackInfo = shallowRef<CoralBonusInfo | null>(null);
  const isEnabled = computed(() => toValue(params.brandKey) === "coral");

  watch([
    isEnabled,
    () => toValue(params.hotel),
    () => toValue(params.offer),
    () => toValue(params.hotelStarCount),
    () => toValue(params.currentPriceValue),
    () => toValue(params.tourType),
    () => toValue(params.isHotelOnly)
  ], async (_, __, onCleanup) => {
    cashbackInfo.value = null;
    if (!isEnabled.value) {
      return;
    }

    const hotel = toValue(params.hotel);
    const offer = toValue(params.offer);
    const currentPriceValue = Number(toValue(params.currentPriceValue));

    if (!hotel?.id || !offer || !Number.isFinite(currentPriceValue) || currentPriceValue <= 0) {
      return;
    }

    let active = true;
    onCleanup(() => { active = false; });

    const bonus = await calculateCoralBonus({
      id: hotel.id,
      night: offer.stayNights,
      day: offer.stayNights,
      star: toValue(params.hotelStarCount),
      price: currentPriceValue,
      checkInDate: offer.checkInDate,
      name: hotel.name,
      countryID: hotel.countryKey ?? hotel.location?.parent?.countryId,
      isOnlyHotel: Boolean(toValue(params.isHotelOnly) || toValue(params.tourType) === "hotel")
    }).catch(() => null);

    if (active) cashbackInfo.value = bonus;
  }, { immediate: true });

  return {
    cashbackInfo
  };
}
