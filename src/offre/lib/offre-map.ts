import type { B2COffer, B2CPriceSearchReference, B2CProduct } from "@/offre/api";
import type { OffreOfferCardTerm } from "@/offre/types";
import {
  formatCurrencySafe,
  resolveHotelImageUrl,
  resolveOfferHref,
  resolveOfferPartySuffix,
  resolveOfferPriceValue,
  stripEnglishBracketFragments
} from "@/offre/lib/product-offer";
import { getReferenceValue } from "@/offre/lib/reference";

export function normalizeMapCoordinate(value: number | string | undefined) {
  const normalizedValue = Number(value);
  return Number.isFinite(normalizedValue) ? normalizedValue : null;
}

export function getPrimaryMapOffer(product: B2CProduct) {
  return Array.isArray(product.offers) && product.offers.length > 0 ? product.offers[0] : null;
}

export function getOfferPassengersCount(offer: B2COffer | null) {
  return offer?.rooms?.reduce((count, room) => {
    return count + (Array.isArray(room?.passengers) ? room.passengers.length : 0);
  }, 0) ?? 0;
}

export function getMapClusterPriceRange(features: Array<{ properties?: { currentPriceValue?: number } }>) {
  const values = features
    .map((feature) => Number(feature?.properties?.currentPriceValue))
    .filter((value) => Number.isFinite(value) && value > 0);

  if (!values.length) {
    return { min: "", max: "" };
  }

  return {
    min: formatCurrencySafe(Math.min(...values)),
    max: formatCurrencySafe(Math.max(...values))
  };
}

export function resolveMapPopupOffset(position: string) {
  // The marker icon extends upward from its coordinates.
  return position.endsWith("top") ? 29 : 7;
}

export function resolveMapPopupPosition({
  anchor, viewport, popup
}: {
  anchor: Pick<DOMRect, "left" | "top">;
  viewport: Pick<DOMRect, "left" | "top" | "right" | "bottom">;
  popup: Pick<DOMRect, "width" | "height">;
}) {
  const { left: x, top: y } = anchor;
  const { width, height } = popup;
  const topGap = resolveMapPopupOffset("top") + 8;
  const otherGap = resolveMapPopupOffset("bottom") + 8;
  // The Yandex theme places the arrow near the corner in diagonal positions.
  const cornerInset = 20;
  const candidates = [
    ["top", x - width / 2, y - topGap - height],
    ["bottom", x - width / 2, y + otherGap],
    ["left", x - otherGap - width, y - height / 2],
    ["right", x + otherGap, y - height / 2],
    ["left top", x - width + cornerInset, y - topGap - height],
    ["right top", x - cornerInset, y - topGap - height],
    ["left bottom", x - width + cornerInset, y + otherGap],
    ["right bottom", x - cornerInset, y + otherGap]
  ] as const;

  let position: (typeof candidates)[number][0] = "top";
  let minOverflow = Infinity;
  for (const [candidate, left, top] of candidates) {
    const overflow = Math.max(0, viewport.left - left)
      + Math.max(0, viewport.top - top)
      + Math.max(0, left + width - viewport.right)
      + Math.max(0, top + height - viewport.bottom);
    if (overflow === 0) {
      return candidate;
    }
    if (overflow < minOverflow) {
      position = candidate;
      minOverflow = overflow;
    }
  }

  return position;
}

export function normalizeMapSearchValue(value: string | null | undefined) {
  const source = String(value ?? "");

  if (!source) {
    return "";
  }

  const normalizedSource = (() => {
    try {
      return source.normalize("NFKC");
    } catch {
      return source;
    }
  })();

  return normalizedSource
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getMapReferenceValue<TValue extends object>(
  reference: B2CPriceSearchReference,
  field: string,
  key: string | number | undefined
) {
  return getReferenceValue<TValue>(reference, field, key);
}

export interface OffreMapBasePoint {
  key: string;
  hotelId: string;
  hotelName: string;
  locationLabel: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  categoryKey?: string | number;
  packageOffer: B2COffer | null;
  isFamilyClub: boolean;
  isEliteHotel: boolean;
}

export interface OffreMapDisplayPoint extends OffreMapBasePoint {
  effectiveOffer: B2COffer | null;
  isLoadingPrice: boolean;
  hasNoHotelOffer: boolean;
  currentPriceValue: number;
  currentPriceLabel: string;
  priceSuffix: string;
  offerHref: string;
}

export type OffreMapSearchPoint = OffreMapDisplayPoint;

export interface OffreMapOverlayModel {
  point: OffreMapDisplayPoint;
  terms: OffreOfferCardTerm[];
  starItems: boolean[];
}

export function buildBaseMapPoints(products: B2CProduct[]) {
  return products
    .map<OffreMapBasePoint | null>((product, index) => {
      const hotel = product.hotel ?? {};
      const coordinates = hotel.coordinates ?? null;
      const latitude = normalizeMapCoordinate(coordinates?.latitude);
      const longitude = normalizeMapCoordinate(coordinates?.longitude);
      const packageOffer = getPrimaryMapOffer(product);
      const hotelId = String(hotel.id ?? hotel.name ?? index);

      if (latitude === null || longitude === null) {
        return null;
      }

      return {
        key: String(hotel.id ?? hotel.name ?? index),
        hotelId,
        hotelName: stripEnglishBracketFragments(hotel.name) || "Без названия",
        locationLabel: stripEnglishBracketFragments(hotel.locationSummary),
        imageUrl: resolveHotelImageUrl(hotel.images),
        latitude,
        longitude,
        categoryKey: hotel.categoryKey,
        packageOffer,
        isFamilyClub: Boolean(hotel.sunFamilyClub || hotel.coralFamilyClub),
        isEliteHotel: Boolean(hotel.eliteHotel)
      };
    })
    .filter((point): point is OffreMapBasePoint => point !== null);
}

export function buildMapSearchPoints(params: {
  points: OffreMapBasePoint[];
  hotelOffersByHotelId: Map<string, B2COffer | null>;
  loadingHotelIds: Set<string>;
  mapOfferMode: "package" | "hotel";
  pricingMode?: unknown;
  hostname: string;
}) {
  return params.points.map<OffreMapSearchPoint>((point) => {
    const hotelMode = params.mapOfferMode === "hotel";
    const hotelOffer = params.hotelOffersByHotelId.get(point.hotelId);
    const isLoadingPrice = hotelMode && params.loadingHotelIds.has(point.hotelId);
    const effectiveOffer = hotelMode ? hotelOffer ?? null : point.packageOffer;
    const passengersCount = getOfferPassengersCount(effectiveOffer);
    const stayNights = Number(effectiveOffer?.stayNights) || 0;
    const currentPriceValue = resolveOfferPriceValue(
      effectiveOffer?.price?.amount,
      params.pricingMode,
      passengersCount,
      stayNights
    );

    return {
      ...point,
      effectiveOffer,
      isLoadingPrice,
      hasNoHotelOffer: hotelMode && hotelOffer === null,
      currentPriceValue,
      currentPriceLabel: formatCurrencySafe(currentPriceValue),
      priceSuffix: resolveOfferPartySuffix(params.pricingMode, effectiveOffer?.rooms?.[0]?.passengers),
      offerHref: resolveOfferHref({
        redirectionUrl: effectiveOffer?.link?.redirectionUrl,
        queryParam: effectiveOffer?.link?.queryParam,
        hostname: params.hostname
      })
    };
  });
}

export function buildPointsByHotelId<TPoint extends { hotelId: string }>(points: TPoint[]) {
  return points.reduce<Map<string, TPoint>>((accumulator, point) => {
    accumulator.set(point.hotelId, point);
    return accumulator;
  }, new Map<string, TPoint>());
}

export function resolveMapHotelOfferRequestIds(
  points: Array<{ hotelId: string }>,
  activeHotelId: string | null,
  sidebarLimit = 4
) {
  return Array.from(new Set([
    activeHotelId,
    ...points.slice(0, sidebarLimit).map((point) => point.hotelId)
  ].filter((hotelId): hotelId is string => Boolean(hotelId))));
}

export function buildHotelIdSet(points: Array<{ hotelId: string }>) {
  return new Set(points.map((point) => point.hotelId));
}

export function buildMapPointsLocationKey(
  points: Array<{ hotelId: string; longitude: number; latitude: number }>
) {
  return [...points]
    .sort((left, right) => {
      if (left.hotelId !== right.hotelId) {
        return left.hotelId.localeCompare(right.hotelId, "en");
      }

      if (left.longitude !== right.longitude) {
        return left.longitude - right.longitude;
      }

      return left.latitude - right.latitude;
    })
    .map((point) => `${point.hotelId}:${point.longitude.toFixed(4)},${point.latitude.toFixed(4)}`)
    .join("|");
}
