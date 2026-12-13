import { expect, it } from "vitest";
import { formatOfferDate } from "@/offre/lib/product-offer";

it.each([
  ["2027-01-15", "15.01.2027"],
  ["2027-01-15T00:15:00+05:00", "15.01.2027"],
  ["2027-01-15T23:45:00Z", "15.01.2027"],
  ["2028-02-29", "29.02.2028"],
  ["2027-02-29", ""],
  ["invalid", ""],
  [undefined, ""]
])("formats the calendar date of %s without timezone conversion", (value, expected) => {
  expect(formatOfferDate(value)).toBe(expected);
});
