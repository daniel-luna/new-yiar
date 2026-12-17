import { useLanguage, LanguageSelect } from "@/components/language-provider";
import { Globe2, MapPin } from "lucide-react";
import { Link, useLocation } from "@tanstack/react-router";

import { useTimeZone } from "@/components/timezone-provider";

export function AppHeader() {
  const { t, locale, cityName, countryName } = useLanguage();
  const { pathname } = useLocation();
  const { timeZone, saved, ready, openTimeZoneDialog } = useTimeZone();

  return (
    <header className="relative z-50 flex h-[76px] items-center justify-between border-b border-border/60 bg-background/80 gap-2 px-3 backdrop-blur-xl sm:px-8 lg:px-12">
      <Link to="/" className="flex items-center gap-2 text-foreground" aria-label={t("Medianoche, inicio")}>
        <Globe2 className="size-7 text-accent" strokeWidth={1.8} />
        <span className="text-sm font-extrabold sm:text-lg tracking-tight">medianoche</span>
      </Link>
      <nav className="flex items-center gap-1 rounded-full border border-border/70 bg-card/50 p-1" aria-label={t("Navegación principal")}>
        <Link
          to="/"
          className={`rounded-full px-2 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${pathname === "/" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {t("Inicio")}
        </Link>
        <Link
          to="/mapa"
          onClick={(event) => {
            if (ready && !saved) {
              event.preventDefault();
              openTimeZoneDialog();
            }
          }}
          className={`rounded-full px-2 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${pathname === "/mapa" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {t("El mapa")}
        </Link>
      </nav>
      <LanguageSelect />
      <button
        type="button"
        onClick={openTimeZoneDialog}
        className="hidden max-w-52 items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground md:flex"
        title={t("Cambiar zona horaria")}
      >
        <MapPin className="size-3.5 shrink-0 text-accent" />
        <span className="truncate">{ready ? timeZone.replaceAll("_", " ") : t("Tu zona horaria")}</span>
      </button>
      <button
        type="button"
        onClick={openTimeZoneDialog}
        className="rounded-full border border-border p-2.5 text-accent md:hidden"
        aria-label={t("Cambiar zona horaria")}
      >
        <MapPin className="size-4" />
      </button>
    </header>
  );
}
