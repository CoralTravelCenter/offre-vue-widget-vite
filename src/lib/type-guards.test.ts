import { describe, expect, it } from "vitest";
import { isPlainObject } from "@/lib/type-guards";

describe("isPlainObject", () => {
  it("accepts object records and rejects non-record values", () => {
    expect(isPlainObject({ value: 1 })).toBe(true);
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject(null)).toBe(false);
    expect(isPlainObject("value")).toBe(false);
  });
});
