import { experimental_createQueryPersister, type AsyncStorage } from "@tanstack/query-persist-client-core";
import type { B2CHotelSearchCriterias, B2CPriceSearchCriterias } from "@/offre/api";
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

export function createSessionStorageAdapter(): AsyncStorage<string> | undefined {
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
        storage.setItem(key, value);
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
        return Object.keys(storage).map((key) => {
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

function createOffreQueryPersister(prefix: string, maxAge: number, refetchOnRestore = true) {
  return experimental_createQueryPersister({
    storage: createSessionStorageAdapter(),
    buster: OFFRE_QUERY_PERSISTENCE_BUSTER,
    maxAge,
    prefix: `offre-widget:${prefix}`,
    refetchOnRestore
  });
}

export const offreQueryPersisters = {
  hotelsInfo: createOffreQueryPersister("hotels-info", offreQueryConfig.hotelsInfo.persistMaxAge),
  departures: createOffreQueryPersister("departures", offreQueryConfig.departures.persistMaxAge),
  hotelOffer: createOffreQueryPersister("hotel-offer", offreQueryConfig.hotelOffer.persistMaxAge),
  productsBatch: createOffreQueryPersister("products-batch", offreQueryConfig.productsBatch.persistMaxAge, false)
} as const;

export async function gcOffreQueryPersisters() {
  await Promise.all([
    offreQueryPersisters.hotelsInfo.persisterGc(),
    offreQueryPersisters.departures.persisterGc(),
    offreQueryPersisters.hotelOffer.persisterGc(),
    offreQueryPersisters.productsBatch.persisterGc()
  ]);
}
