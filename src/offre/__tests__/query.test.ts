// @vitest-environment jsdom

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
    storage.setItem("offre-widget:hotels-info-test", "broken");
    storage.setItem("offre-widget:products-batch-test", JSON.stringify({
      ...JSON.parse(value), state: { dataUpdatedAt: Date.now(), status: "success", data: { meta: { requestState: "partial" } } }
    }));
    const read = vi.spyOn(Object.getPrototypeOf(storage), "getItem");
    await gcOffreQueryPersisters();
    expect(read).toHaveBeenCalledTimes(4);
    expect(read).not.toHaveBeenCalledWith("other");
    expect(Object.keys(storage).sort()).toEqual(["offre-widget:departures-test", "other"]);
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
