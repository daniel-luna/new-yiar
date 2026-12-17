import { english, type TranslationKey } from "./translations";
import type { City } from "./new-year";

export type Language = "es" | "en-GB";
export const LANGUAGE_COOKIE = "medianoche_language";
export function readLanguageCookie(cookie: string): Language {
  const value = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${LANGUAGE_COOKIE}=`))?.split("=")[1];
  return value === "en-GB" ? "en-GB" : "es";
}
export function translate(language: Language, key: TranslationKey, values: Record<string, string | number> = {}) {
  const text = language === "en-GB" ? english[key] : key;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
}
export function localCountryName(language: Language, code: string, fallback: string) {
  if (!/^[A-Z]{2}$/.test(code)) return fallback;
  return new Intl.DisplayNames([language === "es" ? "es-419" : language], { type: "region" }).of(code) ?? fallback;
}
const cityEnglish: Record<string, string> = {
  "Ciudad del Vaticano": "Vatican City", "Luxemburgo": "Luxembourg", "Mónaco": "Monaco", "Tarawa Sur": "South Tarawa", "Andorra la Vieja": "Andorra la Vella", "Puerto España": "Port of Spain", "Yuba": "Juba", "La Haya": "The Hague", "Liubliana": "Ljubljana", "Baguió": "Baguio", "Berna": "Bern", "El Aaiún": "Laayoune", "Yibuti": "Djibouti", "Kioto": "Kyoto", "Skopie": "Skopje", "Porto Novo": "Porto-Novo", "Buyumbura": "Bujumbura", "Saint George": "St George’s", "Saint John": "St John’s", "Túnez": "Tunis", "Asjabad": "Ashgabat", "Reikiavik": "Reykjavik", "Puerto Príncipe": "Port-au-Prince", "Dusambé": "Dushanbe", "Asunción": "Asuncion", "Katmandú": "Kathmandu", "Puerto Moresby": "Port Moresby", "Ciudad de Panamá": "Panama City", "Chisináu": "Chisinau", "Mogadiscio": "Mogadishu", "Mascate": "Muscat", "Ulán Bator": "Ulaanbaatar", "Abuya": "Abuja", "Bisáu": "Bissau", "Amán": "Amman", "Vilna": "Vilnius", "Biskek": "Bishkek", "San José": "San Jose", "Yamena": "N’Djamena", "Tallin": "Tallinn", "Lilongüe": "Lilongwe", "Ciudad de Guatemala": "Guatemala City", "Valparaíso": "Valparaiso", "Nuakchot": "Nouakchott", "Tiflis": "Tbilisi", "Nur-Sultán": "Nur-Sultan", "Vientián": "Vientiane", "Conakri": "Conakry", "Yamusukro": "Yamoussoukro", "Belgrado": "Belgrade", "Belmopán": "Belmopan", "Yaundé": "Yaounde", "Ereván": "Yerevan", "Bakú": "Baku", "Nom Pen": "Phnom Penh", "Cotonú": "Cotonou", "Sofía": "Sofia", "Timbu": "Thimphu", "Uagadugú": "Ouagadougou", "Naipyidó": "Naypyidaw", "Nukualofa": "Nuku’alofa", "Santo Tomé": "Sao Tome", "La Valeta": "Valletta", "Malé": "Male", "Jerusalén": "Jerusalem", "Nasáu": "Nassau", "Hanói": "Hanoi", "Saná": "Sana’a", "Bucarest": "Bucharest", "Damasco": "Damascus", "Lisboa": "Lisbon", "Jartum": "Khartoum", "Varsovia": "Warsaw", "Pionyang": "Pyongyang", "Dar es-Salaam": "Dar es Salaam", "Dublín": "Dublin", "La Habana": "Havana", "Praga": "Prague", "Ciudad de Kuwait": "Kuwait City", "Acra": "Accra", "Trípoli": "Tripoli", "Copenhague": "Copenhagen", "Abiyán": "Abidjan", "Brasilia": "Brasilia", "Bruselas": "Brussels", "Dacca": "Dhaka", "Argel": "Algiers", "Rangún": "Yangon", "Kiev": "Kyiv", "Dubái": "Dubai", "Taskent": "Tashkent", "Ginebra": "Geneva", "Estocolmo": "Stockholm", "Johannesburgo": "Johannesburg", "Ámsterdam": "Amsterdam", "Seúl": "Seoul", "Berlín": "Berlin", "Urumchi": "Urumqi", "Kinsasa": "Kinshasa", "Nueva Delhi": "New Delhi", "Atenas": "Athens", "Bagdad": "Baghdad", "Adís Abeba": "Addis Ababa", "Teherán": "Tehran", "Viena": "Vienna", "Taipéi": "Taipei", "Los Ángeles": "Los Angeles", "Washington D. C.": "Washington, D.C.", "Nueva York": "New York", "Londres": "London", "Estambul": "Istanbul", "Riad": "Riyadh", "Ciudad del Cabo": "Cape Town", "Moscú": "Moscow", "Ciudad de México": "Mexico City", "Roma": "Rome", "Pekín": "Beijing", "Yakarta": "Jakarta", "Bogotá": "Bogota", "El Cairo": "Cairo", "Shanghái": "Shanghai", "Tokio": "Tokyo", "Bombay": "Mumbai", "París": "Paris", "Santiago de Chile": "Santiago", "Calcuta": "Kolkata", "Río de Janeiro": "Rio de Janeiro", "Sídney": "Sydney", "Singapur": "Singapore"
};
export function localCityName(language: Language, city: Pick<City, "name">) {
  return language === "en-GB" ? cityEnglish[city.name] ?? city.name : city.name;
}
