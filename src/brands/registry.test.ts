import { describe, expect, it } from "vitest";
import {
  resolveBrandDefinition,
  resolveBrandKeyByHostname,
  resolveBrandTheme
} from "@/brands/registry";

describe("brand resolution", () => {
  it("detects sunmar by hostname when payload brand is missing", () => {
    expect(resolveBrandKeyByHostname("www.sunmar.ru")).toBe("sunmar");
    expect(resolveBrandDefinition(undefined, { hostname: "www.sunmar.ru" }).key).toBe("sunmar");
  });

  it("detects coral by hostname when payload brand is missing", () => {
    expect(resolveBrandKeyByHostname("www.coral.ru")).toBe("coral");
    expect(resolveBrandDefinition(undefined, { hostname: "www.coral.ru" }).key).toBe("coral");
  });

  it("falls back to coral for unknown hostname or non-browser execution", () => {
    expect(resolveBrandKeyByHostname("example.com")).toBeNull();
    expect(resolveBrandDefinition(undefined, { hostname: "example.com" }).key).toBe("coral");
    expect(resolveBrandDefinition(undefined, { hostname: undefined }).key).toBe("coral");
  });

  it("prefers explicit payload brand over hostname fallback", () => {
    expect(resolveBrandDefinition("coral", { hostname: "www.sunmar.ru" }).key).toBe("coral");
    expect(resolveBrandDefinition("sunmar", { hostname: "www.coral.ru" }).key).toBe("sunmar");
  });

  it("resolves coral elite as a separate theme variant", () => {
    const coralBrand = resolveBrandDefinition("coral");

    expect(resolveBrandTheme({
      brandDefinition: coralBrand,
      theme: "elite"
    })).toEqual({ theme: "elite", themeClass: "offre-theme--coral-elite" });
  });

  it("resolves coral dark as a separate theme variant", () => {
    const coralBrand = resolveBrandDefinition("coral");

    expect(resolveBrandTheme({
      brandDefinition: coralBrand,
      theme: "dark"
    })).toEqual({ theme: "dark", themeClass: "offre-theme--coral-dark" });
  });

  it.each(["dark", "elite", "unexpected"])("falls back to the base Sunmar theme for %s", (theme) => {
    const sunmarBrand = resolveBrandDefinition("sunmar");

    expect(resolveBrandTheme({
      brandDefinition: sunmarBrand,
      theme
    })).toEqual({ theme: "default", themeClass: "offre-theme--sunmar" });
  });
});
