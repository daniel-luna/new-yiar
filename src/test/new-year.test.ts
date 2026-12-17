import { describe, expect, it } from "vitest";

import {
  getCityTimeline,
  getCountryProgress,
  getNewYearInstant,
  getPreviewBounds,
  getSweepLongitude,
  getTargetYear,
  type City,
} from "@/lib/new-year";

const city = (name: string, timeZone: string): City => ({
  id: name,
  name,
  country: name,
  countryCode: "XX",
  timeZone,
  coordinates: [0, 0],
  isCapital: true,
  population: 1,
});

describe("New Year across real IANA timezones", () => {
  it("moves the visual sweep west every five minutes even without a city arrival", () => {
    const start = Date.UTC(2026, 11, 31, 22, 5);
    const cities = [city("Madrid", "Europe/Madrid"), city("London", "Europe/London")];
    const before = getCityTimeline(cities, 2027, start);
    const after = getCityTimeline(cities, 2027, start + 300_000);
    expect(before.map((item) => item.hasArrived)).toEqual([false, false]);
    expect(after.map((item) => item.hasArrived)).toEqual([false, false]);
    expect(getSweepLongitude(2027, start)).toBeCloseTo(28.75);
    expect(getSweepLongitude(2027, start + 300_000)).toBeCloseTo(27.5);
    expect(getSweepLongitude(2027, start - 300_000)).toBeCloseTo(30);
  });

  it("keeps the sweep continuous through the date line and the full replay", () => {
    const bounds = getPreviewBounds(2027);
    expect(getSweepLongitude(2027, bounds.start)).toBe(225);
    expect(getSweepLongitude(2027, Date.UTC(2026, 11, 31, 12))).toBe(180);
    expect(getSweepLongitude(2027, Date.UTC(2026, 11, 31, 12, 5))).toBe(178.75);
    expect(getSweepLongitude(2027, Date.UTC(2027, 0, 1))).toBe(0);
    expect(getSweepLongitude(2027, bounds.end)).toBe(-195);
    for (let now = bounds.start; now < bounds.end; now += 300_000) {
      expect(getSweepLongitude(2027, now + 300_000)).toBeCloseTo((getSweepLongitude(2027, now) ?? 0) - 1.25);
    }
  });

  it("hides the sweep outside the New Year replay window", () => {
    const bounds = getPreviewBounds(2027);
    expect(getSweepLongitude(2027, bounds.start - 1)).toBeNull();
    expect(getSweepLongitude(2027, bounds.end + 1)).toBeNull();
  });

  it("starts 2027 in Kiritimati at 31 December 2026, 10:00 UTC", () => {
    expect(getNewYearInstant(2027, "Pacific/Kiritimati")).toBe(Date.UTC(2026, 11, 31, 10));
  });

  it("starts 2027 in Madrid at 31 December 2026, 23:00 UTC", () => {
    expect(getNewYearInstant(2027, "Europe/Madrid")).toBe(Date.UTC(2026, 11, 31, 23));
  });

  it("starts 2027 in Sydney at 31 December 2026, 13:00 UTC during daylight saving", () => {
    expect(getNewYearInstant(2027, "Australia/Sydney")).toBe(Date.UTC(2026, 11, 31, 13));
  });

  it("starts 2027 in New York at 1 January 2027, 05:00 UTC", () => {
    expect(getNewYearInstant(2027, "America/New_York")).toBe(Date.UTC(2027, 0, 1, 5));
  });

  it("keeps all of 1 January in the current celebration and resets on 2 January", () => {
    expect(getTargetYear(Date.UTC(2026, 11, 31, 12), "Europe/Madrid")).toBe(2027);
    expect(getTargetYear(Date.UTC(2027, 0, 1, 12), "Europe/Madrid")).toBe(2027);
    expect(getTargetYear(Date.UTC(2027, 0, 2, 0), "Europe/Madrid")).toBe(2028);
  });

  it("marks cities discovered only after their own local midnight", () => {
    const timeline = getCityTimeline(
      [city("Kiritimati", "Pacific/Kiritimati"), city("Sídney", "Australia/Sydney")],
      2027,
      Date.UTC(2026, 11, 31, 12),
    );
    expect(timeline.find((item) => item.name === "Kiritimati")?.hasArrived).toBe(true);
    expect(timeline.find((item) => item.name === "Sídney")?.hasArrived).toBe(false);
  });

  it("partially discovers Spain before the Canary Islands reach midnight", () => {
    const zones = ["Africa/Ceuta", "Atlantic/Canary", "Europe/Madrid"];
    expect(getCountryProgress(zones, 2027, Date.UTC(2026, 11, 31, 23, 30)).ratio).toBe(2 / 3);
    expect(getCountryProgress(zones, 2027, Date.UTC(2027, 0, 1, 0, 30)).ratio).toBe(1);
  });
});
