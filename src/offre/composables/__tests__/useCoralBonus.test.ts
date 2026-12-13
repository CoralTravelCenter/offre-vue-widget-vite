import { effectScope, nextTick, ref } from "vue";
import { expect, it, vi } from "vitest";
import { useCoralBonus } from "@/offre/composables/useCoralBonus";
import { useOffreOfferPricing } from "@/offre/composables/useOffreOfferPricing";
import { calculateCoralBonus, type CoralBonusInfo } from "@/offre/lib/coral-bonus";

vi.mock("@/offre/lib/coral-bonus", () => ({ calculateCoralBonus: vi.fn() }));

it("uses the displayed price and discards stale or failed bonus calculations", async () => {
  const scope = effectScope();
  const offer = ref({ price: { amount: 120000 }, stayNights: 6 });
  const calculate = vi.mocked(calculateCoralBonus);
  let finishFirst!: (result: CoralBonusInfo) => void;
  const bonus = { finalBonus: 500, finalBonusLabel: "500 ₽", listOfPromos: [] };
  calculate.mockReturnValueOnce(new Promise(resolve => { finishFirst = resolve; }))
    .mockResolvedValueOnce(bonus)
    .mockRejectedValueOnce(new Error("Calculator unavailable"));

  const { cashbackInfo } = scope.run(() => {
    const { currentPriceValue } = useOffreOfferPricing({ offer, pricingMode: "per-night" });
    return useCoralBonus({
      brandKey: "coral", hotel: { id: 101 }, offer, hotelStarCount: 5,
      currentPriceValue, tourType: "package", isHotelOnly: false
    });
  })!;
  try {
    expect(calculate).toHaveBeenCalledWith(expect.objectContaining({ price: 20000 }));
    offer.value = { price: { amount: 150000 }, stayNights: 6 };
    await vi.waitFor(() => expect(cashbackInfo.value).toEqual(bonus));
    finishFirst({ ...bonus, finalBonus: 100 });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(cashbackInfo.value).toEqual(bonus);
    offer.value = { price: { amount: 180000 }, stayNights: 6 };
    await nextTick();
    expect(cashbackInfo.value).toBeNull();
  } finally {
    scope.stop();
  }
});
