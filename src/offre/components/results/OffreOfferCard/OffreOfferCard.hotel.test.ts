// @vitest-environment jsdom

import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { createApp, h, nextTick, ref } from "vue";
import { expect, it, vi } from "vitest";
import OffreOfferCard from "@/offre/components/results/OffreOfferCard/OffreOfferCard.vue";
import { normalizeWidgetOptions } from "@/offre/lib/payload";
import type { OffreTourType } from "@/offre/types";

it("shows the hotel-only price when the API returns it in topProducts", async () => {
  const fetchPrices = vi.fn(async () => Response.json({
    result: {
      products: [],
      topProducts: [{ hotel: { id: 101 }, offers: [{ price: { amount: 80000 } }] }]
    }
  }));
  vi.stubGlobal("fetch", fetchPrices);

  const product = {
    hotel: { id: 101, name: "Hotel Alpha", location: { id: "101-7", type: 7, name: "Hotel Alpha" } },
    offers: [{ price: { amount: 100000 }, checkInDate: "2027-01-15", stayNights: 7 }]
  };
  const searchOptions = normalizeWidgetOptions({ sortBy: "price" });
  const tourType = ref<OffreTourType>("package");
  const queryClient = new QueryClient();
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({
    render: () => h(OffreOfferCard, {
      product,
      productReference: {},
      searchOptions,
      brandKey: "sunmar",
      tourType: tourType.value,
      "onUpdate:tourType": (value: OffreTourType) => { tourType.value = value; }
    })
  });
  app.use(VueQueryPlugin, { queryClient });

  const price = () => host.querySelector(".final-price")?.textContent?.replace(/\s/g, "");
  const button = (label: string) => {
    return [...host.querySelectorAll("button")].find((item) => item.textContent?.trim() === label);
  };

  try {
    app.mount(host);
    expect(price()).toBe("100000₽");
    expect(fetchPrices).not.toHaveBeenCalled();

    button("Только отель")?.click();
    await vi.waitFor(() => expect(price()).toBe("80000₽"));
    expect(fetchPrices).toHaveBeenCalledExactlyOnceWith(
      "/endpoints/OnlyHotelProduct/PriceSearchList",
      expect.objectContaining({ method: "POST" })
    );

    button("Пакетный тур")?.click();
    await nextTick();
    expect(price()).toBe("100000₽");
    expect(fetchPrices).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount();
    queryClient.clear();
    host.remove();
    window.sessionStorage.clear();
    vi.unstubAllGlobals();
  }
});
