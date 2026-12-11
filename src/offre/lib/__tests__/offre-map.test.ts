import { describe, expect, it } from "vitest";
import {
  buildBaseMapPoints,
  buildHotelIdSet,
  buildMapPointsLocationKey,
  buildMapSearchPoints,
  buildPointsByHotelId,
  getMapClusterPriceRange,
  resolveMapHotelOfferRequestIds,
  resolveMapPopupPosition
} from "@/offre/lib/offre-map";

describe("offre-map helpers", () => {
  it("builds base map points only for hotels with coordinates", () => {
    const points = buildBaseMapPoints([
      {
        hotel: {
          id: 10,
          name: "Hotel Alpha",
          locationSummary: "Hurghada",
          coordinates: { latitude: "27.2", longitude: "33.8" }
        },
        offers: []
      },
      {
        hotel: {
          id: 11,
          name: "Hotel Beta"
        },
        offers: []
      }
    ]);

    expect(points).toHaveLength(1);
    expect(points[0]).toMatchObject({
      hotelId: "10",
      hotelName: "Hotel Alpha",
      locationLabel: "Hurghada"
    });
  });

  it("enriches map points with effective offer and lookup helpers", () => {
    const basePoints = buildBaseMapPoints([{
      hotel: {
        id: 10,
        name: "Hotel Alpha",
        locationSummary: "Hurghada",
        coordinates: { latitude: "27.2", longitude: "33.8" }
      },
      offers: [{
        price: { amount: 120000 },
        stayNights: 6,
        rooms: [{ passengers: [{ passengerType: 0, age: 20 }, { passengerType: 0, age: 20 }] }]
      }]
    }]);

    const points = buildMapSearchPoints({
      points: basePoints,
      hotelOffersByHotelId: new Map(),
      loadingHotelIds: new Set(),
      mapOfferMode: "package",
      pricingMode: "default",
      hostname: "example.com"
    });

    expect(points[0]).toMatchObject({
      hotelId: "10",
      currentPriceValue: 120000
    });
    expect(points[0]?.currentPriceLabel).toContain("120");
    expect(points[0]?.currentPriceLabel).toContain("₽");
    expect(buildPointsByHotelId(points).get("10")).toBe(points[0]);
    expect(buildHotelIdSet(points).has("10")).toBe(true);
  });

  it("excludes unavailable hotel-only prices from the cluster range", () => {
    const basePoints = buildBaseMapPoints([{
      hotel: {
        id: 10,
        name: "Hotel Alpha",
        coordinates: { latitude: "27.2", longitude: "33.8" }
      },
      offers: [{
        price: { amount: 120000 },
        stayNights: 6,
        rooms: [{ passengers: [{ passengerType: 0, age: 20 }] }]
      }]
    }]);

    const points = buildMapSearchPoints({
      points: basePoints,
      hotelOffersByHotelId: new Map([["10", null]]),
      loadingHotelIds: new Set(),
      mapOfferMode: "hotel",
      pricingMode: "default",
      hostname: "example.com"
    });

    expect(points[0]?.currentPriceValue).toBe(0);
    expect(getMapClusterPriceRange(points.map(({ currentPriceValue }) => ({
      properties: { currentPriceValue }
    })))).toEqual({ min: "", max: "" });
    expect(points[0]?.isLoadingPrice).toBe(false);
  });

  it("keeps the popup inside the map at edges and corners", () => {
    const viewport = { left: 0, top: 0, right: 1157, bottom: 520 };
    const popup = { width: 380, height: 150 };
    const positionAt = (left: number, top: number) => {
      return resolveMapPopupPosition({ anchor: { left, top }, viewport, popup });
    };

    expect(positionAt(578, 260)).toBe("top");
    expect(positionAt(578, 16)).toBe("bottom");
    expect(positionAt(16, 260)).toBe("right");
    expect(positionAt(1141, 260)).toBe("left");
    expect(positionAt(16, 16)).toBe("right bottom");
    expect(positionAt(1141, 504)).toBe("left top");
  });

  it("prioritizes the active hotel and limits initial sidebar hotel requests", () => {
    const points = ["101", "202", "303", "404", "505", "606"].map((hotelId) => ({ hotelId }));

    expect(resolveMapHotelOfferRequestIds(points, "505")).toEqual([
      "505",
      "101",
      "202",
      "303",
      "404"
    ]);
    expect(resolveMapHotelOfferRequestIds(points, "202")).toEqual([
      "202",
      "101",
      "303",
      "404"
    ]);
  });

  it("builds a stable location key regardless of point order", () => {
    const left = buildMapPointsLocationKey([
      { hotelId: "202", longitude: 33.8, latitude: 27.2 },
      { hotelId: "101", longitude: 28.8, latitude: 36.9 }
    ]);

    const right = buildMapPointsLocationKey([
      { hotelId: "101", longitude: 28.8, latitude: 36.9 },
      { hotelId: "202", longitude: 33.8, latitude: 27.2 }
    ]);

    expect(left).toBe(right);
  });
});
