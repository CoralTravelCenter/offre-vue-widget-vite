// @vitest-environment jsdom

import { createApp, effectScope } from "vue";
import { VueQueryPlugin } from "@tanstack/vue-query";
import { createWidgetQueryClient } from "@/app/create-widget-query-client";
import * as api from "@/offre/api";
import { normalizeWidgetOptions } from "@/offre/lib/payload";
import { useOffreProductsDataState } from "@/offre/composables/useOffreProductsDataState";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  canUseSessionStorage,
  createSessionStorageAdapter,
  gcOffreQueryPersisters,
  shouldRetryOffreBootstrapQuery
} from "@/offre/query";

describe("offre query retry policy", () => {
  it("retries a transport failure only once", () => {
    const error = new TypeError("network");

    expect(shouldRetryOffreBootstrapQuery(0, error)).toBe(true);
    expect(shouldRetryOffreBootstrapQuery(1, error)).toBe(false);
  });

  it.each([408, 502, 503, 504])("retries HTTP %s once", (status) => {
    expect(shouldRetryOffreBootstrapQuery(0, { kind: "http", status })).toBe(true);
  });

  it.each([400, 404, 429, 500])("does not retry HTTP %s", (status) => {
    expect(shouldRetryOffreBootstrapQuery(0, { kind: "http", status })).toBe(false);
  });

  it("retries a timeout once and never retries a cancellation", () => {
    expect(shouldRetryOffreBootstrapQuery(0, { name: "TimeoutError" })).toBe(true);
    expect(shouldRetryOffreBootstrapQuery(1, { name: "TimeoutError" })).toBe(false);
    expect(shouldRetryOffreBootstrapQuery(0, { name: "AbortError" })).toBe(false);
  });
});

describe("offre query persistence storage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reads only widget queries once and applies the correct TTL and batch validation", async () => {
    const storage = window.sessionStorage;
    const value = JSON.stringify({
      buster: "offre-widget-v1", queryKey: ["test"], queryHash: "test",
      state: { dataUpdatedAt: Date.now() - 40 * 60_000, status: "success" }
    });
    storage.setItem("other", "host");
    storage.setItem("offre-widget:departures-test", value);
    storage.setItem("offre-widget:hotel-offer-test", value);
    storage.setItem("offre-widget:hotel-offer-expired", JSON.stringify({
      ...JSON.parse(value), state: { dataUpdatedAt: Date.now() - 60 * 60_000, status: "success" }
    }));
    storage.setItem("offre-widget:hotels-info-test", "broken");
    storage.setItem("offre-widget:products-batch-test", JSON.stringify({
      ...JSON.parse(value), state: { dataUpdatedAt: Date.now(), status: "success", data: { meta: { requestState: "partial" } } }
    }));
    const read = vi.spyOn(Object.getPrototypeOf(storage), "getItem");
    await gcOffreQueryPersisters();
    expect(read).toHaveBeenCalledTimes(5);
    expect(read).not.toHaveBeenCalledWith("other");
    expect(Object.keys(storage).sort()).toEqual(["offre-widget:departures-test", "offre-widget:hotel-offer-test", "other"]);
    expect(storage.getItem("offre-widget:departures-test")).toBe(value);
    storage.clear();
  });

  it("returns false when sessionStorage access throws", () => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(window, "sessionStorage");

    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      get() {
        throw new Error("blocked");
      }
    });

    expect(canUseSessionStorage()).toBe(false);

    if (originalDescriptor) {
      Object.defineProperty(window, "sessionStorage", originalDescriptor);
    }
  });

  it("swallows storage operation failures in the adapter", () => {
    const adapter = createSessionStorageAdapter();

    expect(adapter).toBeTruthy();
    expect(adapter).not.toBeUndefined();

    const storagePrototype: Storage = Object.getPrototypeOf(window.sessionStorage);
    const getItemSpy = vi.spyOn(storagePrototype, "getItem").mockImplementation(() => {
      throw new Error("read blocked");
    });
    const setItemSpy = vi.spyOn(storagePrototype, "setItem").mockImplementation(() => {
      throw new Error("write blocked");
    });
    const removeItemSpy = vi.spyOn(storagePrototype, "removeItem").mockImplementation(() => {
      throw new Error("remove blocked");
    });

    if (!adapter) {
      throw new Error("Expected session storage adapter to be created");
    }

    expect(adapter.entries).toBeTypeOf("function");

    expect(adapter.getItem("key")).toBeNull();
    expect(() => adapter.setItem("key", "value")).not.toThrow();
    expect(() => adapter.removeItem("key")).not.toThrow();
    expect(() => adapter.entries?.()).not.toThrow();

    expect(getItemSpy).toHaveBeenCalled();
    expect(setItemSpy).toHaveBeenCalled();
    expect(removeItemSpy).toHaveBeenCalled();
  });
});

describe("restoring regional prices", () => {
  const minute = 60_000;
  const response = (amount: number) => ({
    result: { products: [{ hotel: { id: "101" }, offers: [{ price: { amount } }] }] }
  });

  function openWidget() {
    const queryClient = createWidgetQueryClient();
    const app = createApp({}).use(VueQueryPlugin, { queryClient });
    const scope = effectScope();
    const state = app.runWithContext(() => scope.run(() => useOffreProductsDataState({
      activeRegionIdSource: "region",
      matchedHotelsSource: [{
        id: "101", onlyhotel: false, usps: [],
        timeframes: [{ key: "jan", searchFields: { beginDates: ["2027-01-01", "2027-01-31"], nights: [7] } }]
      }],
      hotelInfoByIdSource: new Map([["101", { id: "101", location: { id: "101", type: 7, name: "Hotel" } }]]),
      selectedTimeframeSource: "jan",
      selectedDepartureSource: { id: "1", type: 5, name: "Москва" },
      optionsSource: normalizeWidgetOptions({ sortBy: "price" }),
      hotelOrderByIdSource: new Map([["101", 0]]),
      currentPageSource: 1, pageSize: 5, serverPageModeSource: false
    }))!);
    return {
      state,
      price: () => state.regionProductsSource.value[0]?.offers?.[0]?.price?.amount,
      close() {
        scope.stop();
        queryClient.unmount();
        queryClient.clear();
      }
    };
  }

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it.each([
    { age: 10 * minute, cached: true },
    { age: 30 * minute, cached: true },
    { age: 60 * minute - 1, cached: true },
    { age: 60 * minute, cached: false },
    { age: 60 * minute + 1, cached: false }
  ])("restores a batch aged $age ms", async ({ age, cached }) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const now = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    const search = vi.spyOn(api, "packagePriceSearchList").mockResolvedValue(response(100));
    const first = openWidget();
    await vi.advanceTimersByTimeAsync(10);
    expect(first.price()).toBe(100);
    const key = Object.keys(sessionStorage).find(key => key.startsWith("offre-widget:products-batch-"))!;
    expect(key).toBeTruthy();
    first.close();

    clock.mockReturnValue(now + age);
    search.mockClear();
    let finish!: () => void;
    const pending = new Promise<void>(resolve => { finish = resolve; });
    search.mockImplementation(async () => {
      await pending;
      return response(200);
    });
    const widget = openWidget();
    try {
      await vi.advanceTimersByTimeAsync(10);
      expect(widget.price()).toBe(cached ? 100 : undefined);
      expect(widget.state.productsInitialLoading.value).toBe(!cached);
      expect(widget.state.productsRefetching.value).toBe(false);
      finish();
      await vi.advanceTimersByTimeAsync(10);
      expect(search).toHaveBeenCalledTimes(cached ? 0 : 1);
      const expectedPrice = cached ? 100 : 200;
      expect(widget.price()).toBe(expectedPrice);
      expect(widget.state.mapProductsSource.value[0]?.offers?.[0]?.price?.amount).toBe(expectedPrice);
      expect(widget.state.productsFetching.value).toBe(false);
      expect(widget.state.productsError.value).toBe(false);
      const saved = JSON.parse(sessionStorage.getItem(key)!).state;
      expect(saved.dataUpdatedAt).toBe(cached ? now : now + age);
      expect(saved.data.payload.products[0]?.offers[0].price.amount).toBe(expectedPrice);
    } finally {
      finish();
      widget.close();
    }
  });
});
