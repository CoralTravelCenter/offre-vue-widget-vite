import type {
  B2CApiFailure,
  B2CApiRequestOptions,
  B2CApiResponse,
  B2CHotelsInfoResult,
  B2CListDepartureLocationsResult,
  B2CPriceSearchCriterias,
  B2CPriceSearchResult
} from "@/offre/api-types";
import { getOffrePerformanceNow } from "@/lib/offre-performance";

type HttpMethod = "GET" | "POST";

interface B2CApiEndpoint {
  method: HttpMethod;
  path: string;
}

const B2C_ENDPOINT_PREFIX = "/endpoints";
const B2C_ENDPOINTS = {
  listDepartureLocations: {
    method: "POST",
    path: "/PackageTourHotelProduct/ListDepartureLocations"
  },
  listHotelsInfo: {
    method: "POST",
    path: "/HotelContent/ListHotelsInfo"
  },
  packagePriceSearchList: {
    method: "POST",
    path: "/PackageTourHotelProduct/PriceSearchList"
  },
  hotelPriceSearchList: {
    method: "POST",
    path: "/OnlyHotelProduct/PriceSearchList"
  }
} satisfies Record<string, B2CApiEndpoint>;

function resolveEndpointUrl(endpoint: B2CApiEndpoint) {
  return `${B2C_ENDPOINT_PREFIX}${endpoint.path}`;
}

export function shouldDebugOffreRequests() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const params = new URLSearchParams(window.location.search);

    return params.get("offreDebug") === "1"
      || window.sessionStorage.getItem("offreDebug") === "1";
  } catch {
    return false;
  }
}

function summarizeB2CResponse(response: B2CApiResponse<unknown>) {
  const result = response.result;

  if (!result || typeof result !== "object" || Array.isArray(result)) {
    return {};
  }

  const summary = result as Record<string, unknown>;

  return {
    products: Array.isArray(summary.products) ? summary.products.length : undefined,
    topProducts: Array.isArray(summary.topProducts) ? summary.topProducts.length : undefined,
    hotels: Array.isArray(summary.hotels) ? summary.hotels.length : undefined,
    locations: Array.isArray(summary.locations) ? summary.locations.length : undefined
  };
}

export function logOffreDebug(message: string, details: Record<string, unknown>) {
  if (!shouldDebugOffreRequests()) {
    return;
  }

  console.info(`OffreWidget: ${message} ${JSON.stringify(details)}`);
}

export function classifyB2CApiFailure(error: unknown): B2CApiFailure {
  if (error && typeof error === "object") {
    const candidate = error as { kind?: unknown; name?: unknown; status?: unknown };

    if (candidate.name === "AbortError") {
      return { kind: "abort" };
    }

    if (candidate.name === "TimeoutError") {
      return { kind: "timeout" };
    }

    if (candidate.kind === "http") {
      return {
        kind: "http",
        status: typeof candidate.status === "number" ? candidate.status : undefined
      };
    }

    if (candidate.kind === "parse") {
      return { kind: "parse" };
    }
  }

  if (error instanceof TypeError) {
    return { kind: "transport" };
  }

  return { kind: "unknown" };
}

async function fetchJson<TResponse>(url: string, init?: RequestInit) {
  const response = await fetch(url, init);

  if (!response.ok) {
    const error = new Error(`B2C API request failed: ${response.status} ${response.statusText}`);
    throw Object.assign(error, {
      kind: "http" as const,
      status: response.status,
      statusText: response.statusText,
      url
    });
  }

  try {
    return await response.json() as TResponse;
  } catch (error) {
    const parseError = new Error(`B2C API response parse failed for ${url}`);
    throw Object.assign(parseError, {
      kind: "parse" as const,
      cause: error,
      url
    });
  }
}

interface PendingRequest {
  controller: AbortController;
  consumers: Set<(result: PromiseSettledResult<unknown>) => void>;
}

const pendingRequests = new Map<string, PendingRequest>();

function sharedFetchJson<T>(url: string, method: HttpMethod, body: string | undefined, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const key = JSON.stringify([method, url, body]);
  let request = pendingRequests.get(key);
  if (!request) {
    const controller = new AbortController();
    const consumers: PendingRequest["consumers"] = new Set();
    request = { controller, consumers };
    pendingRequests.set(key, request);

    const finish = (result: PromiseSettledResult<unknown>) => {
      // A replacement may already be running after the last consumer cancelled.
      if (pendingRequests.get(key) === request) pendingRequests.delete(key);
      for (const complete of consumers) complete(result);
    };
    fetchJson<T>(url, {
      method,
      signal: controller.signal,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body
    }).then(
      value => finish({ status: "fulfilled", value }),
      reason => finish({ status: "rejected", reason })
    );
  }

  const { controller, consumers } = request;
  return new Promise<T>((resolve, reject) => {
    const complete = (result: PromiseSettledResult<unknown>) => {
      signal?.removeEventListener("abort", cancel);
      if (result.status === "fulfilled") resolve(result.value as T);
      else reject(result.reason);
    };
    const cancel = () => {
      consumers.delete(complete);
      reject(signal?.reason);
      if (!consumers.size) {
        pendingRequests.delete(key);
        controller.abort();
      }
    };
    consumers.add(complete);
    signal?.addEventListener("abort", cancel, { once: true });
  });
}

async function consultB2CApi<TResult>(
  endpoint: B2CApiEndpoint,
  params?: Record<string, unknown>,
  options: B2CApiRequestOptions = {}
) {
  const url = resolveEndpointUrl(endpoint);
  const startedAt = getOffrePerformanceNow();

  try {
    const query = endpoint.method === "GET" && params
      ? `?${new URLSearchParams(params as Record<string, string>)}`
      : "";
    const body = endpoint.method === "POST" ? JSON.stringify(params ?? {}) : undefined;
    const response = await sharedFetchJson<B2CApiResponse<TResult>>(url + query, endpoint.method, body, options.signal);

    logOffreDebug("B2C API timing", {
      endpoint: endpoint.path,
      method: endpoint.method,
      durationMs: Math.round(getOffrePerformanceNow() - startedAt),
      apiElapsedTime: response.meta?.elapsedTime,
      correlation: response.meta?.correlation,
      ...summarizeB2CResponse(response)
    });

    return response;
  } catch (error) {
    const normalizedError = options.signal?.aborted
      ? new DOMException("B2C API request was aborted", "AbortError")
      : error;
    const failure = classifyB2CApiFailure(normalizedError);

    logOffreDebug("B2C API failure", {
      endpoint: endpoint.path,
      method: endpoint.method,
      durationMs: Math.round(getOffrePerformanceNow() - startedAt),
      failureKind: failure.kind,
      status: failure.status
    });

    throw normalizedError;
  }
}

export async function listDepartureLocations(options: B2CApiRequestOptions = {}) {
  return consultB2CApi<B2CListDepartureLocationsResult>(
    B2C_ENDPOINTS.listDepartureLocations,
    undefined,
    options
  );
}

export async function listHotelsInfo(
  hotelIds: Array<number | string>,
  imageSizes = [4, 7],
  options: B2CApiRequestOptions = {}
) {
  return consultB2CApi<B2CHotelsInfoResult>(
    B2C_ENDPOINTS.listHotelsInfo,
    { hotelIds, imageSizes },
    options
  );
}

export async function packagePriceSearchList(
  searchCriterias: B2CPriceSearchCriterias,
  options: B2CApiRequestOptions = {}
) {
  return consultB2CApi<B2CPriceSearchResult>(
    B2C_ENDPOINTS.packagePriceSearchList,
    { searchCriterias },
    options
  );
}

export async function hotelPriceSearchList(
  searchCriterias: B2CPriceSearchCriterias,
  options: B2CApiRequestOptions = {}
) {
  return consultB2CApi<B2CPriceSearchResult>(
    B2C_ENDPOINTS.hotelPriceSearchList,
    { searchCriterias },
    options
  );
}
