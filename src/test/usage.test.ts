import { describe, expect, it } from "vitest";

import { CITIES } from "@/lib/cities";
import { getCityUsage, resolveCityUsage } from "@/lib/usage";

describe("City usage information", () => {
  it("uses the country usage for Spanish cities in both languages", () => {
    const madrid = CITIES.find((city) => city.name === "Madrid");
    expect(madrid).toBeDefined();
    if (!madrid) return;

    expect(getCityUsage(madrid)?.emoji).toBe("🍇");
    expect(resolveCityUsage(madrid, "es")).toEqual({
      emoji: "🍇",
      text: "Comer 12 uvas en las campanadas",
      url: "https://es.wikipedia.org/wiki/Doce_uvas",
    });
    expect(resolveCityUsage(madrid, "en-GB")).toEqual({
      emoji: "🍇",
      text: "Eat 12 grapes during the chimes",
      url: "https://en.wikipedia.org/wiki/Twelve_Grapes",
    });
  });

  it("gives city usage priority over country usage", () => {
    const usage = resolveCityUsage(
      {
        countryCode: "ES",
        usage: {
          emoji: "🎉",
          text: [{ ES: "Costumbre de la ciudad" }],
          url: [{ ES: "https://example.com/ciudad" }],
        },
      },
      "es",
    );
    expect(usage).toEqual({
      emoji: "🎉",
      text: "Costumbre de la ciudad",
      url: "https://example.com/ciudad",
    });
  });

  it("falls back to Spanish and hides the link when the selected language is missing", () => {
    expect(
      resolveCityUsage(
        {
          countryCode: "ES",
          usage: {
            emoji: "🍇",
            text: [{ ES: "Solo español" }],
            url: [],
          },
        },
        "en-GB",
      ),
    ).toEqual({ emoji: "🍇", text: "Solo español", url: null });
  });

  it("returns nothing for countries without usage", () => {
    const london = CITIES.find((city) => city.name === "Londres");
    expect(london).toBeDefined();
    if (!london) return;
    expect(resolveCityUsage(london, "es")).toBeUndefined();
  });
});
