// @vitest-environment jsdom

import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { createApp, h, nextTick, ref } from "vue";
import { expect, it, vi } from "vitest";
import { useOffreWidgetController } from "@/offre/composables/useOffreWidgetController";
import { normalizeRuntimeWidgetPayload } from "@/offre/lib/payload";

it("rechecks partial results up to three times and accepts an empty first result", async () => {
  const firstRegionIds = Array.from({ length: 12 }, (_, index) => index + 1);
  const secondRegionIds = Array.from({ length: 7 }, (_, index) => index + 13);
  const emptyRegionIds = [20, 21];
  const hotelIds = [...firstRegionIds, ...secondRegionIds, ...emptyRegionIds];
  const firstRegionRequests = [firstRegionIds, [1, 2], [2]];
  const unsoldHotelIds = [16, 17, 18, 19];
  const payload = normalizeRuntimeWidgetPayload({
    hotels: hotelIds,
    options: {
      groupBy: "regions",
      preferRegion: "Первый регион",
      sortBy: "price",
      timeframe: { fixed: ["2027-01-01", "2027-01-31"] }
    }
  });
  const requestedHotelIds: number[][] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (url.endsWith("/ListDepartureLocations")) {
      return Response.json({ result: { locations: [{ id: "msk", type: 5, name: "Москва" }] } });
    }

    if (url.endsWith("/ListHotelsInfo")) {
      return Response.json({ result: {
        hotels: hotelIds.map((id) => ({
          id,
          regionKey: id <= 12 ? "first" : id <= 19 ? "second" : "empty",
          location: { id: String(id), type: 7, name: `Отель ${id}` }
        })),
        regions: {
          first: { name: "Первый регион" },
          second: { name: "Второй регион" },
          empty: { name: "Пустой регион" }
        }
      } });
    }

    if (url.endsWith("/PackageTourHotelProduct/PriceSearchList")) {
      const { searchCriterias } = JSON.parse(String(init?.body)) as {
        searchCriterias: { arrivalLocations: Array<{ id: string }>; paging: { pageSize: number } };
      };
      const ids = searchCriterias.arrivalLocations.map(({ id }) => Number(id));
      expect(searchCriterias.paging.pageSize).toBe(ids.length);
      requestedHotelIds.push(ids);
      if (ids.includes(20)) {
        return Response.json({ result: { products: [{ hotel: { id: 20 }, offers: [] }] } });
      }

      const availableIds = ids.filter((id) => {
        if (id === 1) return ids.length === 2;
        if (id === 2) return ids.length === 1;
        return id <= 15;
      });
      return Response.json({ result: {
        products: availableIds.map((id) => ({
          hotel: { id },
          offers: [{ price: { amount: id <= 2 ? id : 2000 - id * 100 } }]
        }))
      } });
    }

    throw new Error(`Unexpected request: ${url}`);
  }));
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const container = document.createElement("div");
  document.body.append(container);
  const app = createApp({
    setup() {
      const widget = useOffreWidgetController({
        brandKeySource: "coral",
        instanceIdSource: "price-pagination",
        optionsSource: payload.options,
        hotelsListSource: payload.hotels,
        widgetRootRef: ref(container)
      });

      return () => h("div", [
        h("ul", widget.paginatedProducts.value.map((product) => h("li", String(product.hotel?.id)))),
        h("p", widget.productsListState.value.title),
        widget.canLoadMore.value && h("button", { onClick: widget.handleLoadMore }, "Показать ещё"),
        h("button", { onClick: () => widget.setActiveRegion("second") }, "Второй регион"),
        h("button", { "data-empty-region": "", onClick: () => widget.setActiveRegion("empty") }, "Пустой регион")
      ]);
    }
  });
  app.use(VueQueryPlugin, { queryClient });

  const visibleHotels = () => [...container.querySelectorAll("li")].map((item) => Number(item.textContent));

  try {
    app.mount(container);
    await vi.waitFor(() => expect(visibleHotels()).toEqual([1, 2, 12, 11, 10]));
    expect(requestedHotelIds).toEqual(firstRegionRequests);

    container.querySelector("button")?.click();
    await nextTick();
    expect(visibleHotels()).toEqual([1, 2, 12, 11, 10, 9, 8, 7, 6, 5]);
    container.querySelector("button")?.click();
    await nextTick();
    expect(visibleHotels()).toEqual([1, 2, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
    expect(container.querySelector("button")?.textContent).toBe("Второй регион");
    expect(requestedHotelIds).toEqual(firstRegionRequests);

    container.querySelector("button")?.click();
    await vi.waitFor(() => expect(visibleHotels()).toEqual([15, 14, 13]));
    expect(container.querySelector("button")?.textContent).toBe("Второй регион");
    expect(requestedHotelIds).toEqual([...firstRegionRequests, secondRegionIds, unsoldHotelIds, unsoldHotelIds]);

    container.querySelector<HTMLButtonElement>("[data-empty-region]")?.click();
    await vi.waitFor(() => expect(container.textContent).toContain("Увы, подходящих вариантов нет"));
    expect(visibleHotels()).toEqual([]);
    expect(requestedHotelIds).toEqual([
      ...firstRegionRequests, secondRegionIds, unsoldHotelIds, unsoldHotelIds, emptyRegionIds
    ]);
  } finally {
    app.unmount();
    queryClient.clear();
    container.remove();
    sessionStorage.clear();
    vi.unstubAllGlobals();
  }
});
