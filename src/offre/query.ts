import { experimental_createQueryPersister, type AsyncStorage, type PersistedQuery } from "@tanstack/query-persist-client-core";
import type { B2CHotelSearchCriterias, B2CPriceSearchCriterias, OffreProductsBatchResult } from "@/offre/api";
import { classifyB2CApiFailure, hotelPriceSearchList } from "@/offre/api";
import { stableStringify } from "@/lib/stable-stringify";
import { getPriceSearchProducts } from "@/offre/lib/products-batch";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const HOTEL_OFFER_MAX_ATTEMPTS = 3;
const OFFRE_QUERY_PERSISTENCE_BUSTER = "offre-widget-v1";
const RETRYABLE_BOOTSTRAP_STATUSES = new Set([408, 502, 503, 504]);

export function shouldRetryOffreBootstrapQuery(failureCount: number, error: unknown) {
  if (failureCount >= 1) {
    return false;
  }

  const failure = classifyB2CApiFailure(error);

  return failure.kind === "transport"
    || failure.kind === "timeout"
    || (failure.kind === "http" && failure.status !== undefined
      && RETRYABLE_BOOTSTRAP_STATUSES.has(failure.status));
}

export const offreQueryConfig = {
  hotelsInfo: {
    staleTime: 15 * MINUTE,
    gcTime: HOUR,
    persistMaxAge: HOUR
  },
  departures: {
    staleTime: 30 * MINUTE,
    gcTime: HOUR,
    persistMaxAge: HOUR
  },
  hotelOffer: {
    staleTime: 10 * MINUTE,
    gcTime: 30 * MINUTE,
    persistMaxAge: 30 * MINUTE
  },
  productsBatch: {
    staleTime: 10 * MINUTE,
    gcTime: 30 * MINUTE,
    persistMaxAge: 30 * MINUTE
  }
} as const;

export const offreQueryKeys = {
  departures() {
    return ["offre", "departures"] as const;
  },
  hotelOffer(searchCriterias: B2CPriceSearchCriterias | null) {
    return [
      "offre",
      "hotel-offer",
      searchCriterias ? stableStringify(searchCriterias) : "idle",
      HOTEL_OFFER_MAX_ATTEMPTS
    ] as const;
  },
  hotelsInfo(hotelIds: Array<number | string>) {
    return ["offre", "hotels-info", hotelIds] as const;
  },
  productsBatch(searchCriteriasList: B2CPriceSearchCriterias[]) {
    return [
      "offre",
      "products-batch",
      stableStringify(searchCriteriasList)
    ] as const;
  }
};

export function createHotelOfferQueryOptions(criteria: B2CHotelSearchCriterias | null) {
  return {
    queryKey: offreQueryKeys.hotelOffer(criteria),
    enabled: criteria !== null,
    staleTime: offreQueryConfig.hotelOffer.staleTime,
    gcTime: offreQueryConfig.hotelOffer.gcTime,
    retry: false,
    queryFn: async ({ signal }: { signal: AbortSignal }) => {
      if (!criteria) {
        return null;
      }

      for (let attempt = 0; attempt < HOTEL_OFFER_MAX_ATTEMPTS; attempt += 1) {
        signal.throwIfAborted();
        const response = await hotelPriceSearchList(criteria, { signal });
        const offer = getPriceSearchProducts(response.result)[0]?.offers?.[0];
        if (offer) {
          return offer;
        }
      }

      return null;
    }
  };
}

export function canUseSessionStorage() {
  try {
    return typeof window !== "undefined" && typeof window.sessionStorage !== "undefined";
  } catch {
    return false;
  }
}

export function createSessionStorageAdapter(acceptKey: (key: string) => boolean = () => true): AsyncStorage<string> | undefined {
  if (!canUseSessionStorage()) {
    return undefined;
  }

  const storage = window.sessionStorage;

  return {
    getItem(key) {
      try {
        return storage.getItem(key);
      } catch {
        return null;
      }
    },
    setItem(key, value) {
      try {
        if (value) storage.setItem(key, value);
        else storage.removeItem(key);
      } catch {
        // Ignore storage write errors.
      }
    },
    removeItem(key) {
      try {
        storage.removeItem(key);
      } catch {
        // Ignore storage remove errors.
      }
    },
    entries() {
      try {
        return Object.keys(storage).filter(acceptKey).map((key) => {
          try {
            return [key, storage.getItem(key) ?? ""] as [string, string];
          } catch {
            return [key, ""] as [string, string];
          }
        });
      } catch {
        return [];
      }
    }
  };
}

function isCompleteBatch(query: PersistedQuery) {
  const batch = query?.state?.data as OffreProductsBatchResult | undefined;
  return query?.state?.status === "success" && batch?.meta?.requestState === "success";
}

const queryPrefixes = {
  hotelsInfo: "offre-widget:hotels-info",
  departures: "offre-widget:departures",
  hotelOffer: "offre-widget:hotel-offer",
  productsBatch: "offre-widget:products-batch"
} as const;

function createOffreQueryPersister(name: keyof typeof queryPrefixes, storage = createSessionStorageAdapter()) {
  const products = name === "productsBatch";
  return experimental_createQueryPersister({
    storage,
    buster: OFFRE_QUERY_PERSISTENCE_BUSTER,
    maxAge: offreQueryConfig[name].persistMaxAge,
    prefix: queryPrefixes[name],
    refetchOnRestore: !products,
    // TanStack evaluates its filters before fetching. Check the actual result at serialization.
    serialize: products ? query => {
      return isCompleteBatch(query) ? JSON.stringify(query) : "";
    } : undefined,
    deserialize: products ? value => {
      const query: PersistedQuery = JSON.parse(value);
      if (!isCompleteBatch(query)) throw new Error("Incomplete price search cache entry");
      return query;
    } : undefined
  });
}

export const offreQueryPersisters = {
  hotelsInfo: createOffreQueryPersister("hotelsInfo"),
  departures: createOffreQueryPersister("departures"),
  hotelOffer: createOffreQueryPersister("hotelOffer"),
  productsBatch: createOffreQueryPersister("productsBatch")
} as const;

export async function gcOffreQueryPersisters() {
  const names = Object.keys(queryPrefixes) as Array<keyof typeof queryPrefixes>;
  const storage = createSessionStorageAdapter(key => names.some(name => key.startsWith(`${queryPrefixes[name]}-`)));
  if (!storage?.entries) return;

  // Share one snapshot per cleanup while TanStack applies each cache's validation and TTL.
  const entries = storage.entries();
  const snapshot = { ...storage, entries: () => entries };
  await Promise.all(names.map(name => createOffreQueryPersister(name, snapshot).persisterGc()));
}
