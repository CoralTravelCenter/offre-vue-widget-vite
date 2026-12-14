import { afterEach, describe, expect, it, vi } from "vitest";
import {
  classifyB2CApiFailure,
  hotelPriceSearchList,
  listDepartureLocations,
  listHotelsInfo,
  packagePriceSearchList
} from "@/offre/api-client";
import type { B2CPriceSearchCriterias } from "@/offre/api-types";

function createPendingFetch() {
  return vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
    return new Promise<Response>((_resolve, reject) => {
      const signal = init?.signal;

      signal?.addEventListener("abort", () => {
        reject(signal.reason);
      }, { once: true });
    });
  });
}

describe("B2C API client", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("classifies transport and HTTP failures", async () => {
    expect(classifyB2CApiFailure(new TypeError("network"))).toEqual({ kind: "transport" });

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      statusText: "Service Unavailable"
    }));

    const request = listHotelsInfo([101]);

    await expect(request).rejects.toMatchObject({
      kind: "http",
      status: 503
    });
  });

  it.each([
    ["departures", (signal: AbortSignal) => listDepartureLocations({ signal })],
    ["hotels", (signal: AbortSignal) => listHotelsInfo([101], undefined, { signal })],
    ["packages", (signal: AbortSignal) => packagePriceSearchList({} as B2CPriceSearchCriterias, { signal })],
    ["hotel prices", (signal: AbortSignal) => hotelPriceSearchList({} as B2CPriceSearchCriterias, { signal })]
  ] as const)("keeps %s pending until the caller cancels", async (_, start) => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const fetchMock = createPendingFetch();
    vi.stubGlobal("fetch", fetchMock);
    const rejection = expect(start(controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    await vi.advanceTimersByTimeAsync(120_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const transport = fetchMock.mock.calls[0][1]?.signal;
    expect(transport?.aborted).toBe(false);
    expect(controller.signal.aborted).toBe(false);
    controller.abort();
    await rejection;
    expect(transport?.aborted).toBe(true);
    expect(classifyB2CApiFailure(controller.signal.reason)).toEqual({ kind: "abort" });
  });

  it("shares only concurrent requests with the same endpoint and body", async () => {
    const fetchMock = vi.fn(async () => Response.json({ result: { products: [] } }));
    vi.stubGlobal("fetch", fetchMock);
    const criteria = {} as B2CPriceSearchCriterias;
    await Promise.all([
      listHotelsInfo([101]), listHotelsInfo([101]), listHotelsInfo([202]),
      packagePriceSearchList(criteria), hotelPriceSearchList(criteria)
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    await listHotelsInfo([101]);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it("keeps the transport alive for the remaining consumer", async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ result: { hotels: [] } }));
    vi.stubGlobal("fetch", fetchMock);
    const first = new AbortController();
    const cancelled = listHotelsInfo([101], undefined, { signal: first.signal });
    const remaining = listHotelsInfo([101]);
    first.abort();
    await expect(cancelled).rejects.toMatchObject({ name: "AbortError" });
    await expect(remaining).resolves.toEqual({ result: { hotels: [] } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].signal?.aborted).toBe(false);
  });

  it("aborts only after the last cancellation and preserves an immediate replacement", async () => {
    const fetchMock = createPendingFetch();
    vi.stubGlobal("fetch", fetchMock);
    const controllers = [new AbortController(), new AbortController()];
    const done = Promise.allSettled(controllers.map(({ signal }) => listDepartureLocations({ signal })));
    const transport = fetchMock.mock.calls[0][1]?.signal;
    controllers[0].abort();
    expect(transport?.aborted).toBe(false);
    controllers[1].abort();
    expect(transport?.aborted).toBe(true);
    const replacement = new AbortController();
    const next = listDepartureLocations({ signal: replacement.signal });
    await done;
    const joined = listDepartureLocations({ signal: replacement.signal });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    replacement.abort();
    await Promise.allSettled([next, joined]);
  });

  it("shares failures and allows a fresh retry", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 504 }))
      .mockResolvedValueOnce(Response.json({ result: {} }));
    vi.stubGlobal("fetch", fetchMock);
    const results = await Promise.allSettled([listDepartureLocations(), listDepartureLocations()]);
    for (const result of results) {
      expect(result).toMatchObject({ status: "rejected", reason: { status: 504 } });
    }
    await expect(listDepartureLocations()).resolves.toEqual({ result: {} });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
