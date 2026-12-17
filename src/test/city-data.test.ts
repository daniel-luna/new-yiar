import { describe, expect, it } from "vitest";

import { CITIES } from "@/lib/cities";
import { isValidTimeZone } from "@/lib/timezone-cookie";

describe("City timezone data", () => {
  it("assigns every city a valid IANA timezone", () => {
    expect(CITIES).toHaveLength(245);
    expect(CITIES.every((city) => isValidTimeZone(city.timeZone))).toBe(true);
  });

  it("uses coordinate-derived zones instead of the incorrect source labels", () => {
    expect(CITIES.find((city) => city.name === "Asunción")?.timeZone).toBe("America/Asuncion");
    expect(CITIES.find((city) => city.name === "Bridgetown")?.timeZone).toBe("America/Barbados");
    expect(CITIES.find((city) => city.name === "Denver")?.timeZone).toBe("America/Denver");
  });
});
