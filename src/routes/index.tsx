import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, Globe2, Radio, Sparkles } from "lucide-react";

import { useTimeZone } from "@/components/timezone-provider";
import { useNow } from "@/hooks/use-now";
import { CITIES, findCity } from "@/lib/cities";
import {
  formatLocalTime,
  formatShortCountdown,
  formatUtcOffset,
  getNewYearInstant,
  getTargetYear,
} from "@/lib/new-year";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Medianoche | El Año Nuevo recorre el mundo" },
      {
        name: "description",
        content: "Descubre cómo avanza el Año Nuevo por países y ciudades, con la hora local real de cada lugar.",
      },
      { property: "og:title", content: "Medianoche | El Año Nuevo recorre el mundo" },
      {
        property: "og:description",
        content: "Un mapa mundial en vivo para seguir el Año Nuevo, huso horario a huso horario.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const routeCities = ["Kiritimati", "Sídney", "Madrid", "Nueva York", "Pago Pago"]
  .map((name) => findCity(name))
  .filter((city) => city !== undefined);

function HomePage() {
  const { t, locale, cityName, countryName } = useLanguage();
  const { timeZone, saved, ready, openTimeZoneDialog } = useTimeZone();
  const now = useNow();
  const targetYear = now === null ? null : getTargetYear(now, timeZone);
  const yourNewYear = now !== null && targetYear !== null ? getNewYearInstant(targetYear, timeZone) : null;
  const remaining = now !== null && yourNewYear !== null ? yourNewYear - now : null;
  const hasArrived = remaining !== null && remaining <= 0;

  return (
    <main className="app-surface min-h-[calc(100svh-76px)] overflow-hidden px-5 pb-16 pt-16 sm:px-8 sm:pt-20 lg:px-12">
      <section className="mx-auto max-w-5xl text-center">
        <div className="mx-auto mb-8 flex size-14 items-center justify-center rounded-2xl border border-border/80 bg-card/50 text-accent shadow-lg backdrop-blur">
          <Sparkles className="size-7" strokeWidth={1.6} />
        </div>
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.28em] text-accent">
          {t("Un planeta · Una nueva vuelta")}
        </p>
        <h1 className="text-balance text-5xl font-extrabold leading-[1.03] tracking-[-0.055em] text-foreground sm:text-7xl lg:text-[88px]">
          {t("El Año Nuevo")}<br />{t("no llega a la vez.")}
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t("Del primer brindis en Kiritimati al último en Pago Pago. Sigue cómo el mundo entra en {year}, hora a hora y ciudad a ciudad.", { year: targetYear ?? t("el nuevo año") })}
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {ready && saved ? (
            <Link
              to="/mapa"
              className="inline-flex h-13 items-center gap-3 rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground shadow-xl transition-transform hover:-translate-y-1"
            >
              {t("Explorar el mapa")}
              <ArrowUpRight className="size-4" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={openTimeZoneDialog}
              className="inline-flex h-13 items-center gap-3 rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground shadow-xl transition-transform hover:-translate-y-1"
            >
              {t("Empezar el recorrido")}
              <ArrowUpRight className="size-4" />
            </button>
          )}
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <Radio className="size-3.5 text-accent" />
            {t("Hora local calculada en tiempo real")}
          </span>
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-6xl gap-4 md:grid-cols-3" aria-label={t("Información básica")}>
        <article className="rounded-3xl border border-border/70 bg-card/45 p-6 backdrop-blur-md">
          <Globe2 className="mb-5 size-5 text-accent" />
          <p className="text-2xl font-extrabold tracking-tight text-foreground">{t("177 países")}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("Sus territorios se iluminan según avanza la medianoche por sus husos.")}</p>
        </article>
        <article className="rounded-3xl border border-border/70 bg-card/45 p-6 backdrop-blur-md">
          <Clock3 className="mb-5 size-5 text-accent" />
          <p className="text-2xl font-extrabold tracking-tight text-foreground">{CITIES.length} {t("ciudades")}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("Cada marcador responde a su zona IANA, incluidos los cambios de hora estacional.")}</p>
        </article>
        <article className="rounded-3xl border border-border/70 bg-accent/10 p-6 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">{t("Tu medianoche")}</p>
            <span className="size-2 rounded-full bg-accent" />
          </div>
          <p className="mt-4 font-mono text-3xl font-medium tabular-nums text-foreground">
            {now === null ? "--:--:--" : formatLocalTime(now, timeZone, locale)}
          </p>
          <p className="mt-2 truncate text-sm text-muted-foreground">{timeZone.replaceAll("_", " ")}</p>
          <p className="mt-4 text-sm font-semibold text-accent">
            {hasArrived ? t("¡Feliz {year}!", { year: targetYear ?? "" }) : remaining === null ? t("Preparando el recorrido…") : t("Faltan {time}", { time: formatShortCountdown(remaining) })}
          </p>
        </article>
      </section>

      <section className="mx-auto mt-14 max-w-7xl">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{t("De este a oeste")}</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">{t("Una celebración, muchas horas")}</h2>
          </div>
          <p className="text-xs text-muted-foreground">{t("Hora local en este momento")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {routeCities.map((city, index) => (
            <article key={city.id} className="group rounded-3xl border border-border/70 bg-card/45 p-5 backdrop-blur-md transition-colors hover:bg-card/70">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground">0{index + 1}</span>
                <span className="rounded-full bg-secondary/70 px-2.5 py-1 font-mono text-[10px] text-secondary-foreground">
                  {now === null ? "UTC±0" : formatUtcOffset(now, city.timeZone)}
                </span>
              </div>
              <h3 className="mt-8 text-lg font-bold text-foreground">{cityName(city)}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{countryName(city.countryCode, city.country)}</p>
              <p className="mt-5 font-mono text-2xl tabular-nums text-accent">
                {now === null ? "--:--" : formatLocalTime(now, city.timeZone, locale).slice(0, 5)}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
