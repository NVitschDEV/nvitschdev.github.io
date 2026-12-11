import { useEffect, useRef, useState } from "react";
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  type StyleSpecification,
} from "maplibre-gl";

type Location = {
  latitude: number;
  longitude: number;
  label: string;
  isCountry?: boolean | undefined;
};
type Language = "de" | "en";
type MapPoint = Location & {
  zoom: number;
  preferredNames?: string[] | undefined;
  selectionKind?: "place" | "country" | undefined;
  nameDe?: string | undefined;
  nameEn?: string | undefined;
  countryCode?: string | undefined;
};
type OpenFreeMapTileJson = {
  tiles: string[];
  minzoom: number;
  maxzoom: number;
  attribution: string;
};

const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const TILE_JSON_URL = "https://tiles.openfreemap.org/planet";
let germanMapStylePromise: Promise<StyleSpecification> | undefined;

function fallbackMapStyle(): StyleSpecification {
  return {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: "© OpenStreetMap contributors",
      },
    },
    layers: [{ id: "osm-raster", type: "raster", source: "osm" }],
  };
}

const PLACE_LABEL_LAYERS = [
  "label_other",
  "label_village",
  "label_town",
  "label_state",
  "label_city",
  "label_city_capital",
  "label_country_1",
  "label_country_2",
  "label_country_3",
];

const BLUE_MAP_PAINT: Record<string, Record<string, string>> = {
  background: { "background-color": "#edf3ff" },
  water: { "fill-color": "#cce0f8" },
  waterway: { "line-color": "#89b8e5" },
  park: { "fill-color": "#e2edf3" },
  landcover_wood: { "fill-color": "#d4e7e3" },
  landuse_residential: { "fill-color": "#e7effa" },
  building: { "fill-color": "#dce8f8", "fill-outline-color": "#b7cbe8" },
};

function applyBlueMapPalette(map: MapLibreMap) {
  for (const [layerId, properties] of Object.entries(BLUE_MAP_PAINT)) {
    if (!map.getLayer(layerId)) continue;
    for (const [property, color] of Object.entries(properties)) {
      map.setPaintProperty(layerId, property as never, color as never);
    }
  }
}

function loadGermanMapStyle(): Promise<StyleSpecification> {
  germanMapStylePromise ??= (async () => {
    const [styleResponse, tileJsonResponse] = await Promise.all([
      fetch(MAP_STYLE_URL),
      fetch(TILE_JSON_URL),
    ]);
    if (!styleResponse.ok || !tileJsonResponse.ok) {
      throw new Error("Die deutsche Grundkarte ist vorübergehend nicht verfügbar.");
    }

    const style = (await styleResponse.json()) as StyleSpecification;
    const tileJson = (await tileJsonResponse.json()) as OpenFreeMapTileJson;
    const source = style.sources["openmaptiles"];
    if (source?.type !== "vector") {
      throw new Error("Die OpenMapTiles-Vektordatenquelle konnte nicht geladen werden.");
    }

    style.sources["openmaptiles"] = {
      ...source,
      tiles: tileJson.tiles,
      minzoom: tileJson.minzoom,
      maxzoom: tileJson.maxzoom,
      attribution: tileJson.attribution,
    };
    delete style.sources["openmaptiles"].url;
    return style;
  })().catch((error: unknown) => {
    console.warn("OpenFreeMap could not be loaded; using the OpenStreetMap fallback.", error);
    return fallbackMapStyle();
  });
  return germanMapStylePromise;
}

function localizeLabels(map: MapLibreMap, language: Language) {
  const label =
    language === "de"
      ? ([
          "coalesce",
          ["get", "name:de"],
          ["get", "name_de"],
          ["get", "name"],
          ["get", "name:latin"],
        ] as const)
      : ([
          "coalesce",
          ["get", "name:en"],
          ["get", "name_en"],
          ["get", "name:latin"],
          ["get", "name"],
        ] as const);
  for (const layerId of PLACE_LABEL_LAYERS) {
    if (map.getLayer(layerId)?.type === "symbol") {
      map.setLayoutProperty(layerId, "text-field", label as never);
    }
  }
}

function localizeAttribution(map: MapLibreMap, language: Language) {
  const issueLink = map
    .getContainer()
    .querySelector<HTMLAnchorElement>('a[href*="openstreetmap.org/fixthemap"]');
  if (issueLink) issueLink.textContent = language === "de" ? "Fehler melden" : "Report an issue";
}

function createClimateMarker(): HTMLDivElement {
  const element = document.createElement("div");
  element.className = "climate-marker-shell";
  element.setAttribute("aria-hidden", "true");
  element.innerHTML = '<span class="climate-marker"><span></span></span>';
  return element;
}

function showLocationOnMap(
  map: MapLibreMap,
  markerRef: { current: Marker | null },
  location: Location,
) {
  if (location.isCountry) {
    markerRef.current?.remove();
    markerRef.current = null;
    map.flyTo({ center: [location.longitude, location.latitude], zoom: 3.5, duration: 800 });
    return;
  }
  if (!markerRef.current) markerRef.current = new Marker({ element: createClimateMarker() });
  markerRef.current.setLngLat([location.longitude, location.latitude]).addTo(map);
  map.flyTo({
    center: [location.longitude, location.latitude],
    zoom: Math.max(map.getZoom(), 5),
    duration: 800,
  });
}

export default function ClimateMap({
  location,
  onSelect,
  language,
}: {
  location: Location | null;
  onSelect: (location: MapPoint) => void;
  language: Language;
}) {
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const locationRef = useRef(location);
  const onSelectRef = useRef(onSelect);
  const languageRef = useRef(language);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(() => {
    containerRef.current?.classList.toggle("has-selection", location !== null);
  }, [location]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    languageRef.current = language;
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    localizeLabels(map, language);
    localizeAttribution(map, language);
  }, [language]);

  useEffect(() => {
    if (!containerRef.current) return;
    let disposed = false;
    let map: MapLibreMap | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let fallbackApplied = false;

    void loadGermanMapStyle()
      .then((style) => {
        if (disposed || !containerRef.current) return;
        map = new MapLibreMap({
          container: containerRef.current,
          style,
          center: [12, 24],
          zoom: 3,
          minZoom: 2,
          maxZoom: 12,
          attributionControl: false,
        });
        requestAnimationFrame(() => {
          if (!disposed) map?.resize();
        });
        // The portfolio header and responsive panels can change the available map
        // dimensions after mount. Keep MapLibre in sync instead of leaving a blank canvas.
        resizeObserver = new ResizeObserver(() => {
          if (!disposed) map?.resize();
        });
        resizeObserver.observe(containerRef.current);
        mapRef.current = map;
        map.addControl(new NavigationControl({ showCompass: false }), "top-left");
        map.addControl(
          new AttributionControl({
            compact: true,
            customAttribution: `<a href="https://www.openstreetmap.org/fixthemap">${languageRef.current === "de" ? "Fehler melden" : "Report an issue"}</a>`,
          }),
          "bottom-left",
        );

        map.on("error", (event) => {
          // A style can download successfully while its remote vector tiles, glyphs,
          // or sprites fail later. The original fallback only handled style-fetch
          // errors, so those failures could leave an empty map forever. Retry once
          // with plain OpenStreetMap raster tiles, which need no vector style assets.
          console.warn("MapLibre reported a map resource error.", event.error);
          if (!fallbackApplied) {
            fallbackApplied = true;
            setMapReady(false);
            setMapFailed(false);
            map?.setStyle(fallbackMapStyle());
            return;
          }
          setMapFailed(true);
        });

        map.on("style.load", () => {
          // Reveal the map while tiles are still streaming in. Waiting for the full
          // `load` event leaves a blank panel on slower connections.
          setMapFailed(false);
          setMapReady(true);
          localizeLabels(map!, languageRef.current);
          localizeAttribution(map!, languageRef.current);
          applyBlueMapPalette(map!);
        });
        map.on("load", () => {
          localizeLabels(map!, languageRef.current);
          localizeAttribution(map!, languageRef.current);
          const nextLocation = locationRef.current;
          if (!nextLocation) return;
          showLocationOnMap(map!, markerRef, nextLocation);
        });
        map.on("click", (event) => {
          const visiblePlace = map!
            .queryRenderedFeatures(event.point, {
              layers: PLACE_LABEL_LAYERS.filter((layerId) => map!.getLayer(layerId)),
            })
            .find((feature) => feature.properties?.["class"]);
          const properties = visiblePlace?.properties as Record<string, unknown> | undefined;
          const selectionKind = visiblePlace?.layer.id.startsWith("label_country_")
            ? "country"
            : "place";
          const preferredNames = properties
            ? [
                ...new Set(
                  (languageRef.current === "de"
                    ? ["name:de", "name_de", "name", "name:latin", "name_en"]
                    : ["name:en", "name_en", "name:latin", "name", "name:de"]
                  )
                    .map((key) => properties[key])
                    .filter(
                      (name): name is string => typeof name === "string" && name.trim() !== "",
                    ),
                ),
              ]
            : [];
          const getName = (...keys: string[]) =>
            keys
              .map((key) => properties?.[key])
              .find((name): name is string => typeof name === "string" && name.trim() !== "");
          const nameDe = getName("name:de", "name_de", "name", "name:latin", "name:en", "name_en");
          const nameEn = getName("name:en", "name_en", "name:latin", "name", "name:de", "name_de");
          const rawCountryCode = getName("country_code", "countrycode", "iso_a2", "iso_3166_1");
          const countryCode = rawCountryCode?.toUpperCase();
          let latitude = event.lngLat.lat;
          let longitude = event.lngLat.lng;
          if (visiblePlace?.geometry.type === "Point") {
            [longitude, latitude] = visiblePlace.geometry.coordinates;
          }
          onSelectRef.current({
            latitude: Number(latitude.toFixed(4)),
            longitude: Number(longitude.toFixed(4)),
            label:
              preferredNames[0] ??
              (languageRef.current === "de" ? "Gewählter Kartenpunkt" : "Selected map point"),
            nameDe,
            nameEn,
            countryCode: countryCode && /^[A-Z]{2}$/.test(countryCode) ? countryCode : undefined,
            zoom: map!.getZoom(),
            preferredNames,
            selectionKind,
          });
        });
      })
      .catch(() => {
        if (disposed) return;
        setMapFailed(true);
        containerRef.current?.setAttribute("data-map-error", "true");
      });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      markerRef.current?.remove();
      markerRef.current = null;
      mapRef.current = null;
      map?.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const nextLocation = locationRef.current;
    if (!nextLocation) {
      markerRef.current?.remove();
      return;
    }
    showLocationOnMap(map, markerRef, nextLocation);
  }, [location?.latitude, location?.longitude]);

  return (
    <div className="relative h-full w-full bg-map-water">
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full"
        aria-label={
          language === "de"
            ? "Interaktive Weltkarte auf Deutsch"
            : "Interactive world map in English"
        }
        role="application"
      />
      {!mapReady ? (
        <div
          role={mapFailed ? "alert" : "status"}
          className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-map-water/90 text-sm text-muted-foreground"
        >
          {mapFailed
            ? language === "de"
              ? "Die Karte konnte nicht geladen werden."
              : "The map could not be loaded."
            : language === "de"
              ? "Karte wird geladen …"
              : "Loading map …"}
        </div>
      ) : null}
    </div>
  );
}
