import { useLanguage } from "@/components/language-provider";
import * as L from "leaflet";
import * as maplibregl from "maplibre-gl";
import maplibreWorker from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { useEffect, useRef } from "react";
import type { FeatureCollection, Geometry } from "geojson";

import worldCountries from "@/data/world-countries.json";
import {
  getCitySweepArrival,
  getCountryProgress,
  getSweepCityLongitude,
  getSweepLongitude,
  type CityTiming,
} from "@/lib/new-year";

maplibregl.setWorkerUrl(maplibreWorker);

interface CountryProperties {
  iso: string;
  name: string;
  timezones: string[];
  center: [number, number];
}

interface WorldMapProps {
  cities: CityTiming[];
  targetYear: number;
  now: number;
  referenceTimeZone: string;
  selectedCityId: string | null;
  onSelectCity: (cityId: string) => void;
}

const countries = worldCountries as unknown as FeatureCollection<Geometry, CountryProperties>;

const TOOLTIP_VISIBLE_MS = 5000;

function cssColor(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export default function WorldMap(props: WorldMapProps) {
  const { t, language, cityName, countryName } = useLanguage();
  const { cities, targetYear, now, referenceTimeZone, selectedCityId, onSelectCity } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const countriesRef = useRef<L.GeoJSON | null>(null);
  const markersRef = useRef(new Map<string, L.CircleMarker>());
  const sweepRef = useRef<L.Polyline | null>(null);
  const latestProps = useRef(props);
  latestProps.current = props;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const initial = latestProps.current;
    const referenceCity = initial.cities.find((city) => city.timeZone === initial.referenceTimeZone);
    const center = referenceCity?.coordinates ?? ([20, 0] as [number, number]);
    const map = L.map(containerRef.current, {
      minZoom: 1,
      maxZoom: 7,
      zoomControl: false,
      worldCopyJump: false,
      maxBounds: L.latLngBounds([-85, -230], [85, 230]),
      maxBoundsViscosity: 0.8,
    }).setView(center, window.innerWidth < 700 ? 1.3 : 2.2);
    mapRef.current = map;
    map.attributionControl.setPrefix(false);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    maplibreGL({ style: "https://tiles.openfreemap.org/styles/dark" }).addTo(map);

    const undiscovered = cssColor("--map-undiscovered");
    const border = cssColor("--map-border");
    const countryLayer = L.geoJSON(countries, {
      style: {
        color: border,
        weight: 0.55,
        fillColor: undiscovered,
        fillOpacity: 0.68,
      },
      onEachFeature: (feature, layer) => {
        layer.bindTooltip(feature.properties.name, { sticky: true, className: "map-tooltip" });
      },
    }).addTo(map);
    countriesRef.current = countryLayer;

    const markerGroup = L.layerGroup().addTo(map);
    for (const city of initial.cities) {
      const marker = L.circleMarker(city.coordinates, {
        radius: 2.2,
        color: border,
        weight: 0.5,
        fillColor: border,
        fillOpacity: 0.55,
      })
        .bindTooltip(`${city.name} · ${city.country}`, { direction: "top", offset: [0, -4], className: "map-tooltip" })
        .on("click", () => latestProps.current.onSelectCity(city.id));
      marker.addTo(markerGroup);
      markersRef.current.set(city.id, marker);
    }

    return () => {
      map.remove();
      mapRef.current = null;
      countriesRef.current = null;
      markersRef.current.clear();
      sweepRef.current = null;
    };
  }, []);

  useEffect(() => {
    countriesRef.current?.eachLayer((child) => {
      const feature = (child as L.GeoJSON).feature as GeoJSON.Feature<Geometry, CountryProperties> | undefined;
      if (feature) child.setTooltipContent(countryName(feature.properties.iso, feature.properties.name));
    });
    for (const city of cities) {
      markersRef.current.get(city.id)?.setTooltipContent(`${cityName(city)} · ${countryName(city.countryCode, city.country)}`);
    }
    const zoom = containerRef.current?.querySelectorAll<HTMLAnchorElement>(".leaflet-control-zoom a");
    zoom?.forEach((button, index) => {
      const label = language === "es" ? (index === 0 ? "Acercar" : "Alejar") : (index === 0 ? "Zoom in" : "Zoom out");
      button.title = label;
      button.setAttribute("aria-label", label);
    });
  }, [language, cities, cityName, countryName]);

  useEffect(() => {
    const layer = countriesRef.current;
    if (!layer) return;
    const undiscovered = cssColor("--map-undiscovered");
    const discovered = cssColor("--map-discovered");
    const border = cssColor("--map-border");
    layer.eachLayer((child) => {
      const feature = (child as L.GeoJSON).feature as GeoJSON.Feature<Geometry, CountryProperties> | undefined;
      if (!feature) return;
      const progress = getCountryProgress(feature.properties.timezones, targetYear, now);
      (child as L.Path).setStyle({
        color: progress.ratio > 0 ? discovered : border,
        weight: progress.ratio > 0 ? 0.8 : 0.55,
        fillColor: progress.ratio > 0 ? discovered : undiscovered,
        fillOpacity: progress.ratio > 0 ? 0.18 + progress.ratio * 0.58 : 0.68,
      });
    });
  }, [now, targetYear]);

  useEffect(() => {
    const discovered = cssColor("--map-discovered");
    const border = cssColor("--map-border");
    const background = cssColor("--background");
    const sweep = getSweepLongitude(targetYear, now);
    let recentCityId: string | undefined;
    if (sweep === null) {
      recentCityId = cities.filter((city) => city.hasArrived).at(-1)?.id;
    } else {
      let recentLongitude = Number.POSITIVE_INFINITY;
      for (const city of cities) {
        if (getCitySweepArrival(city.coordinates[1], targetYear, now) !== true) continue;
        const longitude = getSweepCityLongitude(city.coordinates[1], targetYear);
        if (longitude < recentLongitude) {
          recentLongitude = longitude;
          recentCityId = city.id;
        }
      }
    }
    for (const city of cities) {
      const marker = markersRef.current.get(city.id);
      if (!marker) continue;
      const arrived = getCitySweepArrival(city.coordinates[1], targetYear, now) ?? city.hasArrived;
      marker.setRadius(city.id === selectedCityId ? 7 : arrived ? 4.2 : 2.2);
      marker.setStyle({
        color: arrived ? background : border,
        weight: arrived ? 1 : 0.5,
        fillColor: arrived ? discovered : border,
        fillOpacity: arrived ? 1 : 0.55,
      });
      marker.getElement()?.classList.toggle("city-pulse", city.id === recentCityId);
    }
  }, [cities, selectedCityId, now, targetYear]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const longitude = getSweepLongitude(targetYear, now);
    if (longitude !== null) {
      if (!sweepRef.current) {
        sweepRef.current = L.polyline([[-82, longitude], [82, longitude]], {
          color: cssColor("--map-discovered"),
          weight: 1,
          opacity: 0.45,
          dashArray: "5 9",
          className: "midnight-sweep",
          interactive: false,
        }).addTo(map);
        sweepRef.current.getElement()?.setAttribute("data-testid", "midnight-sweep");
      } else {
        sweepRef.current.setLatLngs([[-82, longitude], [82, longitude]]);
      }
    } else if (sweepRef.current) {
      sweepRef.current.remove();
      sweepRef.current = null;
    }
  }, [now, targetYear]);

  useEffect(() => {
    if (!selectedCityId) return;
    const marker = markersRef.current.get(selectedCityId);
    if (!marker) return;
    marker.openTooltip();
    const timer = window.setTimeout(() => marker.closeTooltip(), TOOLTIP_VISIBLE_MS);
    return () => {
      window.clearTimeout(timer);
      marker.closeTooltip();
    };
  }, [selectedCityId]);

  useEffect(() => {
    if (!selectedCityId) return;
    const city = latestProps.current.cities.find((item) => item.id === selectedCityId);
    const map = mapRef.current;
    if (city && map) map.flyTo(city.coordinates, Math.max(map.getZoom(), 3.2), { duration: 0.8 });
  }, [selectedCityId]);

  useEffect(() => {
    const current = latestProps.current;
    const city = current.cities.find((item) => item.timeZone === referenceTimeZone);
    const map = mapRef.current;
    if (city && map && current.selectedCityId === null) map.panTo(city.coordinates, { animate: true });
  }, [referenceTimeZone]);

  return <div ref={containerRef} className="absolute inset-0" aria-label={t("Mapa mundial interactivo del Año Nuevo")} />;
}
