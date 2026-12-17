import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { LANGUAGE_COOKIE, localCityName, localCountryName, readLanguageCookie, translate, type Language } from "@/lib/language";
import type { TranslationKey } from "@/lib/translations";
import type { City } from "@/lib/new-year";

const defaultLanguage = {
  language: "es" as Language,
  locale: "es-419",
  setLanguage: (_language: Language) => {},
  t: (key: TranslationKey, values?: Record<string, string | number>) => translate("es", key, values),
  cityName: (city: Pick<City, "name">) => localCityName("es", city),
  countryName: (code: string, fallback: string) => localCountryName("es", code, fallback),
};
const LanguageContext = createContext(defaultLanguage);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("es");
  const { pathname } = useLocation();
  useEffect(() => { setLanguageState(readLanguageCookie(document.cookie)); }, []);
  useEffect(() => {
    document.documentElement.lang = language === "es" ? "es-419" : language;
    const map = pathname === "/mapa";
    const title = map ? "Mapa mundial del Año Nuevo | Medianoche" : "Medianoche | El Año Nuevo recorre el mundo";
    const description = map ? "Sigue en un mapa Leaflet oscuro cómo llega el Año Nuevo a cada país y ciudad según su hora local." : "Descubre cómo avanza el Año Nuevo por países y ciudades, con la hora local real de cada lugar.";
    if (pathname !== "/" && !map) return;
    const syncHead = () => {
      const translatedTitle = translate(language, title);
      if (document.title !== translatedTitle) document.title = translatedTitle;
      for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[property="og:title"]']) {
        const element = document.querySelector(selector);
        const value = selector.includes('og:title') ? translatedTitle : translate(language, description);
        if (element && element.getAttribute("content") !== value) element.setAttribute("content", value);
      }
    };
    syncHead();
    // Route head tags can commit after navigation; keep the visitor's language applied.
    const observer = new MutationObserver(syncHead);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["content"] });
    return () => observer.disconnect();
  }, [language, pathname]);
  const setLanguage = (next: Language) => {
    document.cookie = `${LANGUAGE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
    setLanguageState(next);
  };
  return <LanguageContext.Provider value={{
    language, locale: language === "es" ? "es-419" : language, setLanguage,
    t: (key, values) => translate(language, key, values),
    cityName: (city) => localCityName(language, city),
    countryName: (code, fallback) => localCountryName(language, code, fallback),
  }}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext);

export function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage();
  return <select aria-label={t("Idioma")} value={language} onChange={(event) => setLanguage(event.target.value === "en-GB" ? "en-GB" : "es")} className="h-9 shrink-0 rounded-full border border-border bg-card px-2 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-ring">
    <option value="es">ES</option><option value="en-GB">EN</option>
  </select>;
}
