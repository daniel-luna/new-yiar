import { describe, expect, it } from "vitest";

import { readTimeZoneCookie, serializeTimeZoneCookie } from "@/lib/timezone-cookie";

describe("Timezone preference cookie", () => {
  it("reads a valid saved timezone from among other cookies", () => {
    expect(readTimeZoneCookie("theme=dark; medianoche_timezone=Europe%2FMadrid; other=1")).toBe("Europe/Madrid");
  });

  it("rejects an invalid saved timezone", () => {
    expect(readTimeZoneCookie("medianoche_timezone=Nowhere%2FFake")).toBeNull();
  });

  it("stores the preference for one year across the whole site", () => {
    expect(serializeTimeZoneCookie("Europe/Madrid", true)).toBe(
      "medianoche_timezone=Europe%2FMadrid; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
    );
  });
});
