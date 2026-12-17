import { useLanguage } from "@/components/language-provider";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Clock3, Globe2, MapPin, Pause, Play, Radio, RotateCcw, X } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import { useTimeZone } from "@/components/timezone-provider";
import { useNow } from "@/hooks/use-now";
import { CITIES } from "@/lib/cities";
import {
  formatLocalDate,
  formatLocalTime,
  formatShortCountdown,
  formatUtcOffset,
  getCitySweepArrival,
  getCitySweepInstant,
  getCitySweepTimeline,
  getCityTimeline,
  getNewYearInstant,
  getPreviewBounds,
  getSweepLongitude,
  getTargetYear,
  type CityTiming,
} from "@/lib/new-year";
import { resolveCityUsage } from "@/lib/usage";

const WorldMap = lazy(() => import("@/components/world-map"));

export const Route = createFileRoute("/mapa")({
  head: () => ({
    meta: [
      { title: "Mapa mundial del Año Nuevo | Medianoche" },
      {
        name: "description",
        content: "Sigue en un mapa Leaflet oscuro cómo llega el Año Nuevo a cada país y ciudad según su hora local.",
      },
      { property: "og:title", content: "Mapa mundial del Año Nuevo | Medianoche" },
      {
        property: "og:description",
        content: "El barrido del Año Nuevo en tiempo real: países que se iluminan y 245 ciudades con su medianoche local.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MapPage,
});

function MapFallback() {
  const { t, locale, cityName, countryName } = useLanguage();
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background">
      <div className="text-center">
        <Globe2 className="mx-auto size-8 animate-pulse text-accent" />
        <p className="mt-4 text-sm text-muted-foreground">{t("Preparando el mapa mundial…")}</p>
      </div>
    </div>
  );
}

function MapPage() {
  const { t, language, locale, cityName, countryName } = useLanguage();
  const { timeZone, openTimeZoneDialog } = useTimeZone();
  const now = useNow();
  const targetYear = now === null ? null : getTargetYear(now, timeZone);
  const [mode, setMode] = useState<"live" | "preview">("live");
  const [playing, setPlaying] = useState(false);
  const [previewTime, setPreviewTime] = useState(0);
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const bounds = useMemo(() => getPreviewBounds(targetYear ?? 2027), [targetYear]);
  const displayTime = mode === "live" ? now : previewTime;
  const timeline = useMemo(
    () => (targetYear === null || displayTime === null ? [] : getCityTimeline(CITIES, targetYear, displayTime)),
    [targetYear, displayTime],
  );
  const lineActive =
    targetYear !== null && displayTime !== null && getSweepLongitude(targetYear, displayTime) !== null;
  const sweepTimeline = useMemo(
    () => (targetYear === null ? [] : getCitySweepTimeline(timeline, targetYear)),
    [timeline, targetYear],
  );
  const orderedTimeline = lineActive ? sweepTimeline : timeline;
  const hasArrivedByMode = (city: CityTiming) =>
    lineActive && targetYear !== null && displayTime !== null
      ? getCitySweepArrival(city.coordinates[1], targetYear, displayTime) ?? city.hasArrived
      : city.hasArrived;
  const arrivalInstantByMode = (city: CityTiming) =>
    lineActive && targetYear !== null ? getCitySweepInstant(city.coordinates[1], targetYear) : city.newYearAt;
  const arrived = orderedTimeline.filter((city) => hasArrivedByMode(city));
  const upcoming = orderedTimeline.filter((city) => !hasArrivedByMode(city));
  const nextCity = upcoming[0] ?? null;
  const nextCityAt = nextCity === null ? null : arrivalInstantByMode(nextCity);
  const selectedCity = timeline.find((city) => city.id === selectedCityId) ?? null;
  const selectedUsage = selectedCity ? resolveCityUsage(selectedCity, language) : null;
  const visibleCities = upcoming.length > 0 ? upcoming.slice(0, 5) : arrived.slice(-5).reverse();
  const progress = timeline.length ? (arrived.length / timeline.length) * 100 : 0;
  const yourNewYear = targetYear === null ? null : getNewYearInstant(targetYear, timeZone);

  useEffect(() => {
    if (mode !== "preview" || !playing) return;
    if (previewTime >= bounds.end) {
      setPlaying(false);
      return;
    }
    const timeout = window.setTimeout(() => {
      setPreviewTime((current) => Math.min(bounds.end, current + 300_000));
    }, 2000);
    return () => window.clearTimeout(timeout);
  }, [mode, playing, previewTime, bounds.end]);

  const startPreview = () => {
    setPreviewTime(bounds.start);
    setMode("preview");
    setPlaying(true);
    setSelectedCityId(null);
  };

  const returnToLive = () => {
    setMode("live");
    setPlaying(false);
    setSelectedCityId(null);
  };

  return (
    <main className="flex min-h-[calc(100svh-76px)] flex-col bg-background lg:h-[calc(100svh-76px)] lg:flex-row">
      <aside className="map-scroll order-2 w-full overflow-y-auto border-r border-border/60 bg-background/95 p-5 sm:p-6 lg:order-1 lg:h-full lg:w-[360px] xl:w-[390px]">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
            <span className="size-1.5 rounded-full bg-accent" />
            {mode === "live" ? t("En directo") : t("Reproducción")}
          </span>
          <span className="font-mono text-xs text-muted-foreground">31.12 → 01.01</span>
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.04em] text-foreground">
          {t("Año Nuevo")} {targetYear ?? ""}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("El mundo se ilumina cuando cada lugar llega a las 00:00.")}</p>

        <section className="mt-6 rounded-3xl border border-border/70 bg-card/50 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{t("Tu hora local")}</p>
              <p className="mt-2 font-mono text-3xl tabular-nums text-foreground">
                {now === null ? "--:--:--" : formatLocalTime(now, timeZone, locale)}
              </p>
            </div>
            <button type="button" onClick={openTimeZoneDialog} className="rounded-full border border-border p-2 text-accent hover:bg-secondary" aria-label={t("Editar zona horaria")}>
              <MapPin className="size-4" />
            </button>
          </div>
          <p className="mt-2 truncate text-xs text-muted-foreground">{timeZone.replaceAll("_", " ")}</p>
          <div className="mt-4 border-t border-border/60 pt-4 text-xs text-accent">
            {now !== null && yourNewYear !== null && now < yourNewYear
              ? t("Tu Año Nuevo llega en {time}", { time: formatShortCountdown(yourNewYear - now) })
              : t("¡Feliz {year}!", { year: targetYear ?? "" })}
          </div>
        </section>

        <section className="mt-4 rounded-3xl border border-accent/30 bg-accent/10 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            {nextCity ? t("Próxima medianoche") : t("Recorrido completado")}
          </p>
          {nextCity && displayTime !== null ? (
            <>
              <button type="button" onClick={() => setSelectedCityId(nextCity.id)} className="group mt-3 flex w-full items-center justify-between gap-3 text-left">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{cityName(nextCity)}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">{countryName(nextCity.countryCode, nextCity.country)}</p>
                </div>
                <ArrowRight className="size-4 text-accent transition-transform group-hover:translate-x-1" />
              </button>
              <p className="mt-4 font-mono text-sm text-accent">{t("En {time}", { time: formatShortCountdown((nextCityAt ?? displayTime) - displayTime) })}</p>
            </>
          ) : (
            <p className="mt-3 text-lg font-bold text-foreground">{t("El mundo ya está celebrando.")}</p>
          )}
        </section>

        <section className="mt-6">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{t("Ciudades descubiertas")}</span>
            <span className="font-mono text-foreground">{arrived.length} / {timeline.length}</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
        </section>

        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">
              {upcoming.length > 0 ? t("A continuación") : t("Últimas celebraciones")}
            </h2>
            <Clock3 className="size-4 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            {visibleCities.map((city) => {
              const cityArrived = hasArrivedByMode(city);
              const cityArrivalAt = arrivalInstantByMode(city);
              return (
                <button
                  type="button"
                  key={city.id}
                  onClick={() => setSelectedCityId(city.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${selectedCityId === city.id ? "border-accent/60 bg-accent/10" : "border-transparent bg-card/35 hover:bg-card/65"}`}
                >
                  <span className={`size-2 shrink-0 rounded-full ${cityArrived ? "bg-accent" : "bg-muted-foreground/50"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">{cityName(city)}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{countryName(city.countryCode, city.country)}</span>
                  </span>
                  <span className="text-right font-mono text-[10px] text-muted-foreground">
                    {displayTime === null ? "" : formatUtcOffset(displayTime, city.timeZone)}
                    <span className="mt-1 block text-accent">
                      {displayTime !== null && (cityArrived ? "00:00" : formatShortCountdown(cityArrivalAt - displayTime))}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        <p className="mt-6 text-center text-[11px] text-muted-foreground">{t("Selecciona una ciudad para acercarte en el mapa.")}</p>
      </aside>

      <section className="relative isolate order-1 h-[62svh] min-h-[480px] flex-1 overflow-hidden lg:order-2 lg:h-full">
        {displayTime !== null && targetYear !== null ? (
          <ClientOnly fallback={<MapFallback />}>
            <Suspense fallback={<MapFallback />}>
              <WorldMap
                cities={timeline}
                targetYear={targetYear}
                now={displayTime}
                referenceTimeZone={timeZone}
                selectedCityId={selectedCityId}
                onSelectCity={setSelectedCityId}
              />
            </Suspense>
          </ClientOnly>
        ) : (
          <MapFallback />
        )}

        <div className="pointer-events-none absolute left-4 right-4 top-4 z-[600] flex justify-center sm:left-6 sm:right-6 sm:top-6">
          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-border bg-popover/90 p-1.5 shadow-xl backdrop-blur-xl">
            {mode === "preview" ? (
              <>
                <button type="button" onClick={() => setPlaying((value) => !value)} className="inline-flex h-9 items-center gap-2 rounded-full bg-accent px-4 text-xs font-bold text-accent-foreground">
                  {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                  {playing ? t("Pausar") : t("Seguir")}
                </button>
                <button type="button" onClick={returnToLive} className="inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-semibold text-foreground hover:bg-secondary">
                  <Radio className="size-3.5 text-accent" />
                  {t("Volver en vivo")}
                </button>
              </>
            ) : (
              <button type="button" onClick={startPreview} className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-5 text-xs font-bold text-primary-foreground">
                <Play className="size-3.5" />
                {t("Ver el barrido")}
              </button>
            )}
          </div>
        </div>

        {mode === "preview" && (
          <div className="absolute left-1/2 top-[76px] z-[600] w-[calc(100%-3rem)] max-w-md -translate-x-1/2 rounded-2xl border border-border bg-popover/90 p-3 shadow-lg backdrop-blur-xl sm:top-[88px]">
            <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[10px] text-muted-foreground">
              <span>{t("SIMULACIÓN")}</span>
              <span className="text-accent">{formatLocalDate(previewTime, timeZone, locale)}</span>
            </div>
            <input
              type="range"
              aria-label={t("Momento de la reproducción")}
              className="preview-range h-1.5 w-full cursor-pointer"
              min={bounds.start}
              max={bounds.end}
              step={300_000}
              value={previewTime}
              onChange={(event) => {
                setPreviewTime(Number(event.target.value));
                setPlaying(false);
              }}
            />
          </div>
        )}

        {selectedCity && displayTime !== null && targetYear !== null && (
          <div className="absolute bottom-12 left-1/2 z-[600] w-[calc(100%-3rem)] max-w-sm -translate-x-1/2 rounded-3xl border border-border bg-popover/95 p-5 shadow-2xl backdrop-blur-xl sm:bottom-16">
            <button type="button" onClick={() => setSelectedCityId(null)} className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label={t("Cerrar detalle")}>
              <X className="size-4" />
            </button>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">{selectedCity.hasArrived ? t("Bienvenido, {year}", { year: targetYear }) : t("Cuenta atrás local")}</p>
            <h2 className="mt-2 pr-6 text-2xl font-bold text-foreground">{cityName(selectedCity)}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{countryName(selectedCity.countryCode, selectedCity.country)} · {selectedCity.timeZone.replaceAll("_", " ")}</p>
            {selectedUsage && (
              <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <span aria-hidden="true">{selectedUsage.emoji}</span>
                {selectedUsage.url ? (
                  <a
                    href={selectedUsage.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-border underline-offset-2 transition-colors hover:text-accent"
                  >
                    {selectedUsage.text}
                  </a>
                ) : (
                  <span>{selectedUsage.text}</span>
                )}
              </p>
            )}
            <div className="mt-4 flex items-end justify-between border-t border-border/60 pt-4">
              <span className="font-mono text-2xl tabular-nums text-foreground">{formatLocalTime(displayTime, selectedCity.timeZone, locale)}</span>
              <span className="pb-1 text-right text-xs font-semibold text-accent">
                {selectedCity.hasArrived ? t("Ya es Año Nuevo") : t("En {time}", { time: formatShortCountdown(selectedCity.newYearAt - displayTime) })}
              </span>
            </div>
          </div>
        )}

        <div className="absolute bottom-5 left-5 z-[600] hidden rounded-full border border-border bg-popover/85 px-4 py-2 text-[10px] text-muted-foreground backdrop-blur-md sm:block">
          <span className="mr-2 inline-block size-2 rounded-full bg-map-discovered" />{t("Ya es Año Nuevo")}
          <span className="ml-4 mr-2 inline-block size-2 rounded-full bg-map-undiscovered" />{t("Aún esperando")}
        </div>
        {mode === "preview" && !playing && previewTime >= bounds.end && (
          <button type="button" onClick={startPreview} className="absolute bottom-5 right-5 z-[600] inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
            <RotateCcw className="size-3.5" />{t("Repetir")}
          </button>
        )}
      </section>
    </main>
  );
}
