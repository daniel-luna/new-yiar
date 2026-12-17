export type UsageLanguage = "ES" | "EN";

export interface Usage {
  emoji: string;
  text: Array<Partial<Record<UsageLanguage, string>>>;
  url: Array<Partial<Record<UsageLanguage, string>>>;
}

export interface City {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  timeZone: string;
  coordinates: [number, number];
  isCapital: boolean;
  population: number;
  usage?: Usage;
}

export interface CityTiming extends City {
  newYearAt: number;
  hasArrived: boolean;
}

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();
const newYearCache = new Map<string, number>();

function getFormatter(timeZone: string) {
  let formatter = formatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    formatterCache.set(timeZone, formatter);
  }
  return formatter;
}

export function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const values: Record<string, number> = {};
  for (const part of getFormatter(timeZone).formatToParts(date)) {
    if (part.type !== "literal") values[part.type] = Number(part.value);
  }
  return {
    year: values["year"] ?? 0,
    month: values["month"] ?? 0,
    day: values["day"] ?? 0,
    hour: values["hour"] ?? 0,
    minute: values["minute"] ?? 0,
    second: values["second"] ?? 0,
  };
}

export function getTimeZoneOffsetMs(date: Date, timeZone: string) {
  const parts = getZonedParts(date, timeZone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return Math.round((asUtc - date.getTime()) / 60_000) * 60_000;
}

/** The UTC instant at which a real IANA timezone reaches 1 January, 00:00. */
export function getNewYearInstant(year: number, timeZone: string) {
  const key = `${year}:${timeZone}`;
  const cached = newYearCache.get(key);
  if (cached !== undefined) return cached;

  const desiredLocalTime = Date.UTC(year, 0, 1, 0, 0, 0);
  let instant = desiredLocalTime;
  for (let pass = 0; pass < 3; pass += 1) {
    instant = desiredLocalTime - getTimeZoneOffsetMs(new Date(instant), timeZone);
  }
  newYearCache.set(key, instant);
  return instant;
}

/** One shared target, anchored to the visitor: all of 1 January belongs to that celebration. */
export function getTargetYear(now: number, referenceTimeZone: string) {
  const local = getZonedParts(new Date(now), referenceTimeZone);
  return local.month === 1 && local.day === 1 ? local.year : local.year + 1;
}

export function getCityTimeline(cities: City[], targetYear: number, now: number): CityTiming[] {
  return cities
    .map((city) => {
      const newYearAt = getNewYearInstant(targetYear, city.timeZone);
      return { ...city, newYearAt, hasArrived: now >= newYearAt };
    })
    .sort((a, b) => a.newYearAt - b.newYearAt || a.name.localeCompare(b.name));
}

export function getCountryProgress(timeZones: string[], targetYear: number, now: number) {
  const arrived = timeZones.filter(
    (timeZone) => now >= getNewYearInstant(targetYear, timeZone),
  ).length;
  const total = Math.max(1, timeZones.length);
  return { arrived, total, ratio: arrived / total };
}

export function getCountdown(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor((seconds % 86_400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

export function formatShortCountdown(milliseconds: number) {
  const { days, hours, minutes, seconds } = getCountdown(milliseconds);
  if (days > 0) return `${days} d ${hours} h`;
  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min ${seconds} s`;
  return `${seconds} s`;
}

export function formatLocalTime(now: number, timeZone: string, locale = "es-419") {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(now);
}

export function formatLocalDate(now: number, timeZone: string, locale = "es-419") {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
}

export function formatUtcOffset(now: number, timeZone: string) {
  const minutes = getTimeZoneOffsetMs(new Date(now), timeZone) / 60_000;
  const sign = minutes < 0 ? "−" : "+";
  const absolute = Math.abs(minutes);
  const hours = Math.floor(absolute / 60);
  const remainder = absolute % 60;
  return `UTC${sign}${hours}${remainder ? `:${String(remainder).padStart(2, "0")}` : ""}`;
}

export function getPreviewBounds(targetYear: number) {
  return {
    start: Date.UTC(targetYear - 1, 11, 31, 9, 0, 0),
    end: Date.UTC(targetYear, 0, 1, 13, 0, 0),
  };
}

/** Visual midnight meridian; real civil timezone arrivals remain independent. */
export function getSweepLongitude(targetYear: number, now: number) {
  const bounds = getPreviewBounds(targetYear);
  if (now < bounds.start || now > bounds.end) return null;
  // Keep longitude unwrapped across the date line so the sweep never jumps back.
  return ((Date.UTC(targetYear, 0, 1) - now) / 3_600_000) * 15;
}

/** Wraps a city longitude into the sweep's unwrapped range so crossings happen once per city. */
export function getSweepCityLongitude(longitude: number, targetYear: number) {
  const bounds = getPreviewBounds(targetYear);
  const start = getSweepLongitude(targetYear, bounds.start) ?? 225;
  let unwrapped = longitude;
  while (unwrapped <= start - 360) unwrapped += 360;
  while (unwrapped > start) unwrapped -= 360;
  return unwrapped;
}

/** Marker arrival by actual sweep-line position; null when the line is not active. */
export function getCitySweepArrival(longitude: number, targetYear: number, now: number) {
  const sweep = getSweepLongitude(targetYear, now);
  if (sweep === null) return null;
  return sweep <= getSweepCityLongitude(longitude, targetYear);
}

/** UTC instant at which the sweep line crosses the city longitude. */
export function getCitySweepInstant(longitude: number, targetYear: number) {
  return Date.UTC(targetYear, 0, 1) - getSweepCityLongitude(longitude, targetYear) * 240_000;
}

export interface CitySweepTiming extends CityTiming {
  sweepLongitude: number;
  sweepAt: number;
}

/** Cities in the exact order the sweep line crosses them, westwards. */
export function getCitySweepTimeline(cities: CityTiming[], targetYear: number): CitySweepTiming[] {
  return cities
    .map((city) => {
      const sweepLongitude = getSweepCityLongitude(city.coordinates[1], targetYear);
      return { ...city, sweepLongitude, sweepAt: getCitySweepInstant(city.coordinates[1], targetYear) };
    })
    .sort((a, b) => b.sweepLongitude - a.sweepLongitude || a.name.localeCompare(b.name));
}
