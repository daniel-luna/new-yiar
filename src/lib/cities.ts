import cityData from "@/data/cities.json";
import type { City } from "@/lib/new-year";

export const CITIES = cityData as unknown as City[];

export function findCity(name: string) {
  return CITIES.find((city) => city.name === name);
}
