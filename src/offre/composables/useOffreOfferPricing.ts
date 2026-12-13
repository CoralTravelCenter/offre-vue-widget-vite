import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { B2COffer } from "@/offre/api";
import {
  formatCurrencySafe,
  resolveOfferPriceValue,
  resolveOfferPartySuffix
} from "@/offre/lib/product-offer";

export function useOffreOfferPricing(params: {
  offer: MaybeRefOrGetter<B2COffer | null>;
  pricingMode: MaybeRefOrGetter<unknown>;
}) {
  const offer = computed(() => toValue(params.offer));

  const currentPriceValue = computed(() => resolveOfferPriceValue(offer.value, toValue(params.pricingMode)));
  const oldPriceValue = computed(() => resolveOfferPriceValue(offer.value, toValue(params.pricingMode), "oldAmount"));

  const currentPriceLabel = computed(() => formatCurrencySafe(currentPriceValue.value));
  const oldPriceLabel = computed(() => formatCurrencySafe(oldPriceValue.value));
  const priceSuffix = computed(() => {
    if (!currentPriceLabel.value) {
      return "";
    }

    return resolveOfferPartySuffix(
      toValue(params.pricingMode),
      offer.value?.rooms?.[0]?.passengers
    );
  });

  const discountPercent = computed(() => {
    const value = Number(offer.value?.price?.discountPercent);
    return Number.isFinite(value) && value > 0 ? value : 0;
  });

  return {
    currentPriceValue,
    oldPriceValue,
    currentPriceLabel,
    oldPriceLabel,
    priceSuffix,
    discountPercent
  };
}
