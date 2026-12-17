import { describe, expect, it } from "vitest";
import { localCityName, localCountryName, readLanguageCookie, translate } from "@/lib/language";
import { formatLocalDate, getNewYearInstant } from "@/lib/new-year";

describe("Language preferences", () => {
  it("defaults to international Spanish when the language cookie is missing or invalid", () => {
    expect(readLanguageCookie("")).toBe("es");
    expect(readLanguageCookie("medianoche_language=fr")).toBe("es");
  });
  it("restores British English independently of the timezone cookie", () => {
    expect(readLanguageCookie("medianoche_timezone=Europe%2FMadrid; medianoche_language=en-GB")).toBe("en-GB");
  });
  it("localises geographic names for both supported languages", () => {
    expect(localCityName("en-GB", { name: "Nueva York" })).toBe("New York");
    expect(localCityName("es", { name: "Nueva York" })).toBe("Nueva York");
    expect(localCountryName("en-GB", "GB", "Reino Unido")).toBe("United Kingdom");
    expect(localCountryName("es", "GB", "United Kingdom")).toBe("Reino Unido");
  });
  it("uses the selected language for dates without changing local midnight", () => {
    const midnight = getNewYearInstant(2027, "Europe/London");
    expect(formatLocalDate(midnight, "Europe/London", "en-GB")).toBe("Friday 1 January");
    expect(formatLocalDate(midnight, "Europe/London", "es-419")).toBe("viernes, 1 de enero");
  });
});
