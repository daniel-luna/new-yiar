import worldCountries from "@/data/world-countries.json";
import type { Language } from "@/lib/language";
import type { City, Usage, UsageLanguage } from "@/lib/new-year";

interface CountryFeature {
  properties: { iso: string };
  usage?: Usage;
}

const countryUsageByIso = new Map<string, Usage>();

for (const feature of (worldCountries as unknown as { features: CountryFeature[] }).features) {
  if (feature.usage) countryUsageByIso.set(feature.properties.iso, feature.usage);
}

export interface ResolvedUsage {
  emoji: string;
  text: string;
  url: string | null;
}

function pickLocalized(
  entries: Array<Partial<Record<UsageLanguage, string>>> | undefined,
  language: Language,
) {
  if (!entries) return undefined;
  const preferred: UsageLanguage = language === "en-GB" ? "EN" : "ES";
  const fallback: UsageLanguage = preferred === "EN" ? "ES" : "EN";
  for (const entry of entries) {
    if (entry[preferred]) return entry[preferred];
  }
  for (const entry of entries) {
    if (entry[fallback]) return entry[fallback];
  }
  for (const entry of entries) {
    const value = Object.values(entry)[0];
    if (value) return value;
  }
  return undefined;
}

export function getCityUsage(city: Pick<City, "countryCode" | "usage">) {
  return city.usage ?? countryUsageByIso.get(city.countryCode);
}

export function resolveCityUsage(
  city: Pick<City, "countryCode" | "usage">,
  language: Language,
): ResolvedUsage | undefined {
  const usage = getCityUsage(city);
  if (!usage) return undefined;
  const text = pickLocalized(usage.text, language);
  if (!text) return undefined;
  return {
    emoji: usage.emoji,
    text,
    url: pickLocalized(usage.url, language) ?? null,
  };
}
