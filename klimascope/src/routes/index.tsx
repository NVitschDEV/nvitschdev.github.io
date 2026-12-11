import { useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertCircle,
  BookOpen,
  Database,
  Droplets,
  Globe,
  Languages,
  LocateFixed,
  MapPin,
  Search,
  ThermometerSun,
  X,
} from "lucide-react";
import { Bar, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } from "recharts";

import { Button } from "@/components/ui/button";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  getClimateData,
  getCountryClimateData,
  getClimatePreview,
  reverseGeocodeCity,
  searchPlaces,
  type ClimateData,
  type ClimateDataResult,
  type PlaceResult,
} from "@/lib/climate.functions";
import {
  findOfflineMapPlace,
  preloadCorePlaceIndex,
  searchOfflinePlaces,
} from "@/lib/offline-place-index";
import { KOPPEN_GUIDE_GROUPS, KOPPEN_NAMES, KOPPEN_SOURCES } from "@/lib/koppen-guide";
import { KOPPEN_GUIDE_GROUPS_EN } from "@/lib/koppen-guide-en";
import countryCatalog from "@/lib/country-catalog.json";

const ClimateMap = lazy(() => import("@/components/climate-map"));
const corePlaceIndexUrl = `${import.meta.env.BASE_URL}place-tiles/cities-core.json.gz?v=2026-09-26-de`;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const HALF_DAY_MS = 12 * 60 * 60 * 1000;
const CLIMATE_CACHE_STORAGE_KEY = "klimascope-climate-cache-v2";
const MAX_PERSISTED_CLIMATE_ENTRIES = 32;
const PERSISTED_CLIMATE_MAX_AGE_MS = 7 * ONE_DAY_MS;
type Language = "de" | "en";
const MONTH_LABELS = {
  de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
} as const;
type CountryCatalogEntry = (typeof countryCatalog)[number];

type PersistedClimateCache = Record<string, { savedAt: number; result: ClimateDataResult }>;

const COPY = {
  de: {
    subtitle: "Weltweiter Klimaatlas",
    climateButton: "Klimazonen",
    climateBadge: "Klimadatenpunkt",
    countryClimateBadge: "Landesmittel · flächenweit",
    countryClimateLabel: "Flächenweiter Landesmittelwert",
    countryClimateSummary: (count: number) =>
      `Flächenweiter Näherungswert aus ${count} über das Land verteilten Klimapunkten. Nicht bevölkerungsgewichtet.`,
    countryDataSource: (count: number) => `Open-Meteo ERA5-Land · ${count} räumliche Stichproben`,
    pointDataSource: {
      "open-meteo": "ERA5-Land über Open-Meteo",
      "nasa-power": "NASA POWER · Ausweichquelle",
      copernicus: "Copernicus ERA5-Land",
    },
    countrySearchHeading: "Länder · Flächenmittel",
    countrySearchDetail: "Klimamittel für das gesamte Staatsgebiet",
    spatialSamples: "Räumliche Stichproben",
    closeChart: "Diagramm schließen",
    temperature: "Temperatur",
    precipitation: "Niederschlag",
    preview: "Vorschau",
    fullDataUnavailable: "30-Jahres-Daten derzeit nicht verfügbar",
    fullDataLoading: "vollständige 30-Jahres-Auswertung lädt …",
    dataUnavailable: "Daten nicht verfügbar",
    monthlyMeans: "Monatsmittel",
    annualMean: "Jahresmittel",
    annualPrecipitation: "Jahresniederschlag",
    warmestMonth: "Wärmster Monat",
    dryMonths: "Trockene Monate",
    evaluating: "Wird ausgewertet",
    summary: [
      "Ganzjährig humid",
      "Kurze Trockenzeit",
      "Ausgeprägte Trockenzeit",
      "Überwiegend arid",
    ],
    summaryDescription:
      "Monatliche Mittelwerte aus täglichen Modelldaten für den gewählten Koordinatenpunkt.",
    koppenZone: "Klimazone (Köppen)",
    referencePeriod: "Referenzzeitraum",
    loading: "Wird geladen",
    wettestMonth: "Nassester Monat",
    timezone: "Zeitzone",
    dataSource: "Datenquelle",
    zoneMeaning: "Bedeutung",
    guideButtonTitle: "Alle Klimazonen und ihre Bedeutung anzeigen",
    guideButtonLabel: "Köppen-Klimazonen erklärt",
    guideKicker: "Klimawissen",
    guideTitle: "Köppen-Klimazonen erklärt",
    guideDescription:
      "Alle Klimacodes, ihre Buchstaben und die typischen Bedingungen – in kompakter Form.",
    guideIntroTitle: "So liest du einen Klimacode",
    guideIntro:
      "Der erste Großbuchstabe steht für die Klimafamilie. Die folgenden Buchstaben verfeinern – je nach Familie – die Trockenzeit, die Niederschlagsverteilung oder die Sommer- und Wintertemperaturen. Bei B-Klimaten bedeuten W und S Wüste und Steppe; sie sind nicht dasselbe wie die Kleinbuchstaben w und s für trockene Jahreszeiten.",
    familyTags: ["Tropisch", "Trocken", "Warmgemäßigt", "Kontinental / boreal", "Polar"],
    zoneCount: "Klimazonen",
    letterHeading: "Buchstaben in dieser Klimagruppe",
    noteTitle: "Hinweis:",
    guideNote:
      "Die Klimazone hier wird aus den Monatswerten des Referenzzeitraums 1991–2020 abgeleitet. Veröffentlichungen können sich in einzelnen Schwellen und Grenzfällen unterscheiden; die Einordnung ist daher als Orientierung zu verstehen.",
    sources: "Quellen und weiterführende Informationen",
    searchPlaceholder: "Stadt oder Land suchen …",
    searchLabel: "Stadt oder Land suchen",
    clearSearch: "Suche leeren",
    searching: "Orte werden gesucht …",
    noPlace: "Kein Ort gefunden.",
    placeSearchUnavailable: "Die Ortssuche ist gerade nicht erreichbar. Bitte versuche es erneut.",
    loadingMap: "Karte wird geladen …",
    loadingClimate: "Klimadaten werden geladen",
    translatingPlace: "Ortsname wird übersetzt …",
    retry: "Erneut versuchen",
    startupError: "Klimascope konnte nicht starten",
    selectedPoint: "Gewählter Kartenpunkt",
    mapLabel: "Interaktive Weltkarte auf Deutsch",
    footer: "Klimamodellwerte, keine Messstation · Kartendaten © OpenStreetMap · Ortsdaten ©",
    languageName: "Sprache wechseln: Deutsch",
    languageSwitch: "EN",
    climateError: "Klimadaten sind vorübergehend nicht verfügbar.",
    dataPanel: {
      buttonTitle: "Datenquellen und Berechnung erklären",
      buttonLabel: "Daten & Methode",
      kicker: "Transparente Daten",
      title: "Woher kommen die Daten?",
      description:
        "Klimascope verbindet tägliche Klimadaten mit einer interaktiven Karte und Ortsdaten.",
      sections: [
        {
          title: "Klima · ERA5-Land",
          body: "Die Hauptquelle ist die ERA5-Land-Reanalyse über die Open-Meteo Archive API (ca. 10-km-Raster). Geladen werden tägliche Mitteltemperatur in 2 m Höhe und tägliche Niederschlagssumme für den ausgewählten Koordinatenpunkt. Das sind Raster- und Modellwerte, keine Messung einer Wetterstation am Ort.",
        },
        {
          title: "Referenzzeitraum · 1991–2020",
          body: "Die vollständige Auswertung lädt die Teilzeiträume 1991–2005, 2006–2015 und 2016–2020. Daraus berechnet die Anwendung Monatsmittel der täglichen Temperaturen und den mittleren monatlichen Niederschlag über die Jahre; die zwölf Monatswerte ergeben die Jahreswerte. Für einen schnelleren Start kann zunächst eine Vorschau für 2016–2020 erscheinen.",
        },
        {
          title: "Landesmittel · flächenweit",
          body: "Die derzeit verfügbaren Landesmittel stammen ausschließlich aus Open-Meteo ERA5-Land und werden aus bis zu 24 über die größten Landesteile verteilten, flächengewichteten Punkten berechnet. Copernicus-Landeswerte werden erst angezeigt, wenn ein separater vorab berechneter Datensatz verfügbar ist. Klimascope vermischt die Anbieter nicht.",
        },
        {
          title: "Punkt-Ausweichquelle · NASA POWER",
          body: "Wenn die Open-Meteo Archive API für einen ausgewählten Ort fehlschlägt, fragt Klimascope NASA POWER für denselben Koordinatenpunkt und denselben Referenzzeitraum 1991–2020 ab. Der NASA-Wert wird separat gecacht und sichtbar als NASA POWER gekennzeichnet. Länderwerte wechseln nicht zu NASA POWER und werden nicht mit Punktdaten vermischt.",
        },
        {
          title: "Karte und Ortsnamen",
          body: "Die Basiskarte nutzt OpenFreeMap/OpenMapTiles mit OpenStreetMap-Daten. Die Suche verwendet die Open-Meteo Geocoding API. Beim Kartenklick sucht Klimascope zuerst im lokalen GeoNames-Ortsindex; falls nötig, folgen eine Photon-Rückwärtssuche und eine Open-Meteo-Ortssuche.",
        },
      ],
      sourcesTitle: "Quellen",
      sources: [
        {
          label: "Open-Meteo · Historical Weather API",
          url: "https://open-meteo.com/en/docs/historical-weather-api",
        },
        {
          label: "NASA POWER · Daily API",
          url: "https://power.larc.nasa.gov/docs/services/api/temporal/daily/",
        },
        {
          label: "Copernicus · ERA5-Land monthly means",
          url: "https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land-monthly-means",
        },
        {
          label: "Open-Meteo · Geocoding API",
          url: "https://open-meteo.com/en/docs/geocoding-api",
        },
        { label: "OpenFreeMap", url: "https://openfreemap.org/" },
        { label: "OpenStreetMap · Copyright", url: "https://www.openstreetmap.org/copyright" },
        { label: "GeoNames", url: "https://www.geonames.org/" },
        {
          label: "Natural Earth · Ländergrenzen (1:50m)",
          url: "https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/",
        },
        { label: "Photon Geocoder", url: "https://photon.komoot.io/" },
      ],
    },
  },
  en: {
    subtitle: "Interactive global climate atlas",
    climateButton: "Climate zones",
    climateBadge: "Climate data point",
    countryClimateBadge: "Country-wide estimate",
    countryClimateLabel: "Country-wide area mean",
    countryClimateSummary: (count: number) =>
      `Country-wide estimate from ${count} climate samples distributed across the territory. Not population-weighted.`,
    countryDataSource: (count: number) => `Open-Meteo ERA5-Land · ${count} spatial samples`,
    pointDataSource: {
      "open-meteo": "ERA5-Land via Open-Meteo",
      "nasa-power": "NASA POWER · fallback source",
      copernicus: "Copernicus ERA5-Land",
    },
    countrySearchHeading: "Countries · area-wide estimates",
    countrySearchDetail: "Climate average for the entire country",
    spatialSamples: "Spatial samples",
    closeChart: "Close chart",
    temperature: "Temperature",
    precipitation: "Precipitation",
    preview: "Preview",
    fullDataUnavailable: "30-year data is currently unavailable",
    fullDataLoading: "Loading the complete 30-year analysis …",
    dataUnavailable: "Data unavailable",
    monthlyMeans: "Monthly averages",
    annualMean: "Annual mean",
    annualPrecipitation: "Annual precipitation",
    warmestMonth: "Warmest month",
    dryMonths: "Dry months",
    evaluating: "Calculating",
    summary: [
      "Humid year-round",
      "Short dry season",
      "Pronounced dry season",
      "Predominantly arid",
    ],
    summaryDescription: "Monthly averages from daily model data for the selected coordinate point.",
    koppenZone: "Köppen climate zone",
    referencePeriod: "Reference period",
    loading: "Loading",
    wettestMonth: "Wettest month",
    timezone: "Time zone",
    dataSource: "Data source",
    zoneMeaning: "Meaning",
    guideButtonTitle: "View all climate zones and what they mean",
    guideButtonLabel: "Köppen climate zones explained",
    guideKicker: "Climate guide",
    guideTitle: "Köppen climate zones explained",
    guideDescription: "A concise guide to climate codes, their letters, and typical conditions.",
    guideIntroTitle: "How to read a climate code",
    guideIntro:
      "The first capital letter identifies the climate family. The following letters add detail about dry seasons, precipitation patterns, or summer and winter temperatures, depending on the family. In B climates, W and S mean desert and steppe; they are different from the lowercase w and s for dry seasons.",
    familyTags: ["Tropical", "Dry", "Temperate", "Continental / boreal", "Polar"],
    zoneCount: "climate zones",
    letterHeading: "Letters used in this climate group",
    noteTitle: "Note:",
    guideNote:
      "The climate zone shown here is derived from monthly values for the 1991–2020 reference period. Published classifications may differ in some thresholds and edge cases, so treat this as a guide.",
    sources: "Sources and further reading",
    searchPlaceholder: "Search for a city or country …",
    searchLabel: "Search for a city or country",
    clearSearch: "Clear search",
    searching: "Searching places …",
    noPlace: "No places found.",
    placeSearchUnavailable: "Place search is unavailable right now. Please try again.",
    loadingMap: "Loading map …",
    loadingClimate: "Loading climate data",
    translatingPlace: "Translating place name …",
    retry: "Try again",
    startupError: "Klimascope could not start",
    selectedPoint: "Selected map point",
    mapLabel: "Interactive world map in English",
    footer:
      "Climate model estimates, not weather-station readings · Map data © OpenStreetMap · Place data ©",
    languageName: "Switch language: English",
    languageSwitch: "DE",
    climateError: "Climate data is temporarily unavailable.",
    dataPanel: {
      buttonTitle: "Learn about data sources and calculations",
      buttonLabel: "Data & methods",
      kicker: "Data transparency",
      title: "Where does the data come from?",
      description: "Klimascope combines daily climate data with an interactive map and place data.",
      sections: [
        {
          title: "Climate · ERA5-Land",
          body: "The primary source is the ERA5-Land reanalysis through the Open-Meteo Archive API (about a 10 km grid). For the selected coordinate, the app requests daily mean temperature at 2 m and daily precipitation totals. These are gridded/model values, not readings from a weather station at the selected place.",
        },
        {
          title: "Reference period · 1991–2020",
          body: "The full analysis loads the periods 1991–2005, 2006–2015, and 2016–2020. It calculates monthly averages from daily temperatures and average monthly precipitation across the years; annual figures are derived from the 12 monthly values. A 2016–2020 preview may appear first while the full period loads.",
        },
        {
          title: "Country mean · area-wide",
          body: "Currently available country means use Open-Meteo ERA5-Land only and are calculated from up to 24 area-weighted points distributed across the largest land components. Copernicus country values will be shown only when a separate precomputed dataset is available. Klimascope does not blend providers.",
        },
        {
          title: "Point fallback · NASA POWER",
          body: "If the Open-Meteo Archive API fails for a selected place, Klimascope requests NASA POWER for the same coordinates and the same 1991–2020 reference period. NASA results are cached separately and labeled NASA POWER. Country results do not fall back to NASA POWER, and point data is never blended with country data.",
        },
        {
          title: "Map and place names",
          body: "The basemap uses OpenFreeMap/OpenMapTiles with OpenStreetMap data. Search uses the Open-Meteo Geocoding API. On map clicks, Klimascope first checks its local GeoNames place index; if needed, it uses Photon reverse geocoding and an Open-Meteo place search.",
        },
      ],
      sourcesTitle: "Sources",
      sources: [
        {
          label: "Open-Meteo · Historical Weather API",
          url: "https://open-meteo.com/en/docs/historical-weather-api",
        },
        {
          label: "NASA POWER · Daily API",
          url: "https://power.larc.nasa.gov/docs/services/api/temporal/daily/",
        },
        {
          label: "Copernicus · ERA5-Land monthly means",
          url: "https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land-monthly-means",
        },
        {
          label: "Open-Meteo · Geocoding API",
          url: "https://open-meteo.com/en/docs/geocoding-api",
        },
        { label: "OpenFreeMap", url: "https://openfreemap.org/" },
        { label: "OpenStreetMap · Copyright", url: "https://www.openstreetmap.org/copyright" },
        { label: "GeoNames", url: "https://www.geonames.org/" },
        {
          label: "Natural Earth · Admin 0 country boundaries (1:50m)",
          url: "https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/",
        },
        { label: "Photon Geocoder", url: "https://photon.komoot.io/" },
      ],
    },
  },
} as const;

type SelectedLocation = {
  latitude: number;
  longitude: number;
  label: string;
  country?: string | undefined;
  countryCode?: string | undefined;
  nameDe?: string | undefined;
  nameEn?: string | undefined;
  labelLanguage?: Language | undefined;
  isCountry?: boolean | undefined;
  spatialSampleCount?: number | undefined;
};

type SelectedMapPoint = SelectedLocation & {
  zoom: number;
  preferredNames?: string[] | undefined;
  selectionKind?: "place" | "country" | undefined;
};

const KOPPEN_ZONE_MEANINGS_DE = new Map<string, string>(
  KOPPEN_GUIDE_GROUPS.flatMap((group) => group.zones).map((zone) => [zone.code, zone.meaning]),
);
const KOPPEN_ZONE_MEANINGS_EN = new Map<string, string>(
  KOPPEN_GUIDE_GROUPS_EN.flatMap((group) => group.zones).map((zone) => [zone.code, zone.meaning]),
);
const KOPPEN_NAMES_EN: Record<string, string> = Object.fromEntries(
  KOPPEN_GUIDE_GROUPS_EN.flatMap((group) => group.zones.map((zone) => [zone.code, zone.name])),
);

export const Route = createFileRoute("/")({
  head: () => ({
    links: [
      {
        rel: "preload",
        href: corePlaceIndexUrl,
        as: "fetch",
        type: "application/json",
        crossOrigin: "anonymous",
      },
    ],
    meta: [
      { title: "Klimascope – Weltweiter interaktiver Klimaatlas" },
      {
        name: "description",
        content:
          "Orte weltweit auf der Karte auswählen und Klimadiagramme für Temperatur und Niederschlag der Jahre 1991–2020 erkunden.",
      },
      { property: "og:title", content: "Klimascope – Weltweiter interaktiver Klimaatlas" },
      {
        property: "og:description",
        content:
          "Interaktive Weltkarte im Vollbild mit modernen Klimadiagrammen für Temperatur und Niederschlag.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClimateAtlas,
  errorComponent: ({ error }) => <PageError message={error.message} />,
});

function ClimateAtlas() {
  const queryClient = useQueryClient();
  const fetchClimate = useServerFn(getClimateData);
  const fetchCountryClimate = useServerFn(getCountryClimateData);
  const fetchClimatePreview = useServerFn(getClimatePreview);
  const findPlaces = useServerFn(searchPlaces);
  const findMapCity = useServerFn(reverseGeocodeCity);
  const [location, setLocation] = useState<SelectedLocation | null>(null);
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [offlineSearch, setOfflineSearch] = useState<{ term: string; places: PlaceResult[] }>({
    term: "",
    places: [],
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [resolvingMapClick, setResolvingMapClick] = useState(false);
  const mapLookupRequest = useRef(0);
  const [language, setLanguage] = useState<Language>("de");
  const [languageReady, setLanguageReady] = useState(false);
  const [climateCacheReady, setClimateCacheReady] = useState(false);
  const copy = COPY[language];
  const chartConfig = {
    temperature: { label: copy.temperature, color: "var(--temperature)" },
    precipitation: { label: copy.precipitation, color: "var(--precipitation)" },
  } satisfies ChartConfig;

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("klimascope-language");
    if (storedLanguage === "de" || storedLanguage === "en") setLanguage(storedLanguage);
    setLanguageReady(true);
  }, []);

  useEffect(() => {
    restoreClimateQueryCache(queryClient);
    setClimateCacheReady(true);
  }, [queryClient]);

  useEffect(() => {
    let timer: number | undefined;
    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== "updated" || event.action.type !== "success") return;
      if (!isClimateQueryKey(event.query.queryKey)) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => persistClimateQueryCache(queryClient), 250);
    });
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
  }, [queryClient]);

  useEffect(() => {
    if (!languageReady) return;
    document.documentElement.lang = language;
    window.localStorage.setItem("klimascope-language", language);
    document.title =
      language === "de"
        ? "Klimascope – Weltweiter Klimaatlas"
        : "Klimascope – Global Climate Atlas";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        language === "de"
          ? "Orte weltweit auf der Karte auswählen und Klimadiagramme für Temperatur und Niederschlag der Jahre 1991–2020 erkunden."
          : "Select places around the world and explore climate charts for temperature and precipitation from 1991–2020.",
      );
  }, [language, languageReady]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchTerm(query.trim()), 120);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const term = searchTerm.trim();
    if (term.length < 2) {
      setOfflineSearch({ term, places: [] });
      return;
    }
    let active = true;
    void searchOfflinePlaces(term)
      .then((results) => {
        if (!active) return;
        setOfflineSearch({
          term,
          places: results.map((place) => ({
            id: place.id,
            name: place.name,
            country: place.country,
            countryCode: place.countryCode,
            admin1: null,
            latitude: place.latitude,
            longitude: place.longitude,
            elevation: null,
            featureCode: place.featureCode,
          })),
        });
      })
      .catch(() => {
        if (active) setOfflineSearch({ term, places: [] });
      });
    return () => {
      active = false;
    };
  }, [searchTerm]);

  useEffect(() => {
    if (!document.querySelector(`link[rel="preload"][href="${corePlaceIndexUrl}"]`)) {
      void preloadCorePlaceIndex();
    }
  }, []);

  const climateQuery = useQuery({
    queryKey: ["climate", location?.latitude, location?.longitude],
    queryFn: () => {
      if (!location) {
        return Promise.resolve({
          status: "unavailable" as const,
          message: "Bitte wähle einen Ort aus.",
        });
      }
      const data = { latitude: location.latitude, longitude: location.longitude };
      return fetchClimate({ data });
    },
    enabled: climateCacheReady && location !== null && !location.isCountry,
    staleTime: ONE_DAY_MS,
    gcTime: ONE_DAY_MS,
  });

  const countryClimatePreviewQuery = useQuery({
    queryKey: ["country-climate-preview", location?.countryCode],
    queryFn: () =>
      fetchCountryClimate({
        data: { countryCode: location?.countryCode ?? "", preview: true },
      }),
    enabled:
      climateCacheReady &&
      location?.isCountry === true &&
      queryClient.getQueryData<ClimateDataResult>(["country-climate", location.countryCode])
        ?.status !== "success",
    staleTime: HALF_DAY_MS,
    gcTime: ONE_DAY_MS,
  });

  const countryClimateQuery = useQuery({
    queryKey: ["country-climate", location?.countryCode],
    queryFn: () =>
      fetchCountryClimate({
        data: { countryCode: location?.countryCode ?? "", preview: false },
      }),
    enabled:
      climateCacheReady &&
      location?.isCountry === true &&
      (queryClient.getQueryData<ClimateDataResult>(["country-climate", location.countryCode])
        ?.status === "success" ||
        countryClimatePreviewQuery.data !== undefined),
    staleTime: ONE_DAY_MS,
    gcTime: ONE_DAY_MS,
  });

  const climatePreviewQuery = useQuery({
    queryKey: ["climate-preview", location?.latitude, location?.longitude],
    queryFn: () => {
      if (!location) {
        return Promise.resolve({
          status: "unavailable" as const,
          message: "Bitte wähle einen Ort aus.",
        });
      }
      const data = { latitude: location.latitude, longitude: location.longitude };
      return fetchClimatePreview({ data });
    },
    enabled:
      climateCacheReady &&
      location !== null &&
      !location.isCountry &&
      climateQuery.data?.status !== "success",
    staleTime: HALF_DAY_MS,
    gcTime: ONE_DAY_MS,
  });

  const placesQuery = useQuery({
    queryKey: ["places", searchTerm, language],
    queryFn: () => findPlaces({ data: { query: searchTerm, language } }),
    enabled: searchTerm.length >= 2,
    staleTime: ONE_DAY_MS,
    gcTime: ONE_DAY_MS,
  });

  const placeOptions = useMemo(() => {
    const localPlaces = offlineSearch.term === searchTerm ? offlineSearch.places : [];
    const candidates = placesQuery.isFetching
      ? [...localPlaces, ...(placesQuery.data ?? [])]
      : [...(placesQuery.data ?? []), ...localPlaces];
    const seen = new Set<string>();
    return candidates
      .filter((place) => {
        const key = `${normalizePlaceSearch(place.name)}|${place.countryCode ?? ""}|${place.latitude.toFixed(2)}|${place.longitude.toFixed(2)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 6);
  }, [offlineSearch, placesQuery.data, placesQuery.isFetching, searchTerm]);

  const countryMatches = useMemo(() => {
    const term = normalizePlaceSearch(searchTerm);
    if (term.length < 2) return [];
    return countryCatalog
      .filter((country) =>
        [country.code, country.en, country.de, ...country.aliases].some((name) =>
          normalizePlaceSearch(name).includes(term),
        ),
      )
      .sort((a, b) => {
        const aExact = [a.en, a.de, a.code].some((value) => normalizePlaceSearch(value) === term);
        const bExact = [b.en, b.de, b.code].some((value) => normalizePlaceSearch(value) === term);
        return Number(bExact) - Number(aExact);
      })
      .slice(0, 4);
  }, [searchTerm]);

  const localizedPlaceQuery = useQuery({
    queryKey: [
      "localized-map-city",
      location?.latitude.toFixed(4),
      location?.longitude.toFixed(4),
      language,
    ],
    queryFn: async () => {
      if (!location) return null;
      // The map supplies both localized names when available. Search or
      // reverse-geocode only when the selected feature has no name for this UI language.
      const searchResults =
        location.label.trim().length >= 2
          ? await findPlaces({
              data: { query: location.label, language },
            }).catch(() => [])
          : [];
      const nearestPlace = searchResults.sort(
        (a, b) =>
          Math.hypot(
            a.latitude - location.latitude,
            (a.longitude - location.longitude) * Math.cos((location.latitude * Math.PI) / 180),
          ) -
          Math.hypot(
            b.latitude - location.latitude,
            (b.longitude - location.longitude) * Math.cos((location.latitude * Math.PI) / 180),
          ),
      )[0];
      if (
        nearestPlace &&
        Math.hypot(
          nearestPlace.latitude - location.latitude,
          (nearestPlace.longitude - location.longitude) *
            Math.cos((location.latitude * Math.PI) / 180),
        ) < 0.5
      ) {
        return {
          label: nearestPlace.name,
          country: nearestPlace.country,
          countryCode: nearestPlace.countryCode,
        };
      }

      const localizedPlace = await findMapCity({
        data: {
          latitude: location.latitude,
          longitude: location.longitude,
          zoom: 8,
          language,
        },
      });
      return localizedPlace
        ? {
            label: localizedPlace.name,
            country: localizedPlace.country,
            countryCode: localizedPlace.countryCode,
          }
        : null;
    },
    enabled: location !== null && !(language === "de" ? location.nameDe : location.nameEn),
    staleTime: ONE_DAY_MS,
    gcTime: ONE_DAY_MS,
  });

  const choosePlace = (place: PlaceResult) => {
    if (place.featureCode === "PCLI" && place.countryCode) {
      const country = countryCatalog.find((candidate) => candidate.code === place.countryCode);
      if (country) {
        chooseCountry(country);
        return;
      }
    }
    mapLookupRequest.current += 1;
    setResolvingMapClick(false);
    setLocation({
      latitude: place.latitude,
      longitude: place.longitude,
      label: place.name,
      country: place.country,
      countryCode: place.countryCode,
      nameDe: language === "de" ? place.name : undefined,
      nameEn: language === "en" ? place.name : undefined,
      labelLanguage: language,
    });
    setQuery("");
    setSearchOpen(false);
  };

  const chooseCountry = (country: CountryCatalogEntry) => {
    mapLookupRequest.current += 1;
    setResolvingMapClick(false);
    const name = countryDisplayName(country, language);
    setLocation({
      latitude: country.latitude,
      longitude: country.longitude,
      label: name,
      nameDe: country.de,
      nameEn: country.en,
      countryCode: country.code,
      labelLanguage: language,
      isCountry: true,
      spatialSampleCount: country.sampleCount,
    });
    setQuery("");
    setSearchOpen(false);
  };

  const chooseMapPoint = async (point: SelectedMapPoint) => {
    if (point.selectionKind === "country") {
      const names = new Set((point.preferredNames ?? [point.label]).map(normalizePlaceSearch));
      const country = countryCatalog.find(
        (candidate) =>
          candidate.code === point.countryCode ||
          [candidate.en, candidate.de, ...candidate.aliases].some((name) =>
            names.has(normalizePlaceSearch(name)),
          ),
      );
      if (country) {
        chooseCountry(country);
        return;
      }
    }
    const requestId = ++mapLookupRequest.current;
    setResolvingMapClick(true);
    setSearchOpen(false);
    try {
      const offlineCity = await findOfflineMapPlace(point);
      const city =
        offlineCity ??
        (await queryClient.fetchQuery({
          queryKey: [
            "map-city",
            point.latitude.toFixed(4),
            point.longitude.toFixed(4),
            Math.floor(point.zoom),
            language,
          ],
          queryFn: () =>
            findMapCity({
              data: {
                latitude: point.latitude,
                longitude: point.longitude,
                zoom: point.zoom,
                language,
              },
            }),
          staleTime: ONE_DAY_MS,
          gcTime: ONE_DAY_MS,
        }));
      if (requestId !== mapLookupRequest.current) return;
      // When a visible locality label was clicked, the offline matcher has already
      // prioritized that exact name over nearby hamlets before selecting coordinates.
      const mapName = language === "de" ? point.nameDe : point.nameEn;
      setLocation({
        ...point,
        ...(city ?? {}),
        label: mapName ?? city?.name ?? point.label,
        country: city?.country ?? point.country,
        countryCode: point.countryCode ?? city?.countryCode,
        nameDe: point.nameDe ?? (offlineCity ? city?.name : undefined),
        nameEn: point.nameEn ?? (!offlineCity ? city?.name : undefined),
        labelLanguage: language,
      });
    } catch {
      if (requestId !== mapLookupRequest.current) return;
      setLocation({ ...point, labelLanguage: language });
    } finally {
      if (requestId === mapLookupRequest.current) setResolvingMapClick(false);
    }
  };

  const climateResult = climateQuery.data;
  const isCountry = location?.isCountry === true;
  const selectedClimateResult = isCountry ? countryClimateQuery.data : climateResult;
  const queriedClimate =
    selectedClimateResult?.status === "success" ? selectedClimateResult.data : undefined;
  const previewResult = isCountry ? countryClimatePreviewQuery.data : climatePreviewQuery.data;
  const quickClimate = previewResult?.status === "success" ? previewResult.data : undefined;
  const climate =
    queriedClimate ?? (quickClimate?.referencePeriod === "1991–2020" ? quickClimate : undefined);
  const previewClimate = !climate ? quickClimate : undefined;
  const diagramClimate = climate ?? previewClimate;
  const climateError =
    selectedClimateResult?.status === "unavailable" && previewResult?.status === "unavailable"
      ? language === "de"
        ? selectedClimateResult.message
        : copy.climateError
      : null;
  const warmest = useMemo(
    () =>
      diagramClimate?.months.reduce((best, month) =>
        month.temperature > best.temperature ? month : best,
      ),
    [diagramClimate],
  );
  const wettest = useMemo(
    () =>
      diagramClimate?.months.reduce((best, month) =>
        month.precipitation > best.precipitation ? month : best,
      ),
    [diagramClimate],
  );
  const koppen = useMemo(
    () =>
      climate && location && !location.isCountry
        ? koppenClimate(climate.months, location.latitude, language)
        : null,
    [climate, location, language],
  );
  const koppenMeaning = koppen
    ? (language === "de" ? KOPPEN_ZONE_MEANINGS_DE : KOPPEN_ZONE_MEANINGS_EN).get(koppen.code)
    : undefined;
  const displayedPlaceName = location
    ? ((language === "de" ? location.nameDe : location.nameEn) ??
      localizedPlaceQuery.data?.label ??
      (location.labelLanguage !== language && localizedPlaceQuery.isFetching
        ? copy.translatingPlace
        : location.label))
    : "";
  const displayedCountry = location
    ? (localizedCountryName(
        location.countryCode ?? localizedPlaceQuery.data?.countryCode,
        language,
      ) ??
      localizedPlaceQuery.data?.country ??
      (location.labelLanguage !== language && localizedPlaceQuery.isFetching
        ? ""
        : location.country))
    : undefined;
  const displayedSpatialSampleCount =
    climate?.spatialSampleCount ??
    previewClimate?.spatialSampleCount ??
    location?.spatialSampleCount ??
    0;

  return (
    <main lang={language} className="relative h-[100dvh] w-full overflow-hidden">
      {/* Vollbild-Karte */}
      <div className="absolute inset-0">
        <ClientOnly fallback={<MapSkeleton label={copy.loadingMap} />}>
          <Suspense fallback={<MapSkeleton label={copy.loadingMap} />}>
            <ClimateMap language={language} location={location} onSelect={chooseMapPoint} />
          </Suspense>
        </ClientOnly>
      </div>

      {/* Schwebende Kopfzeile */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-[1100] p-3 sm:p-4">
        <div className="pointer-events-auto glass-panel mx-auto flex max-w-[1400px] items-center justify-between gap-4 rounded-2xl px-4 py-3">
          <div className="flex shrink-0 items-center gap-3">
            <div className="grid size-9 place-items-center rounded-xl bg-primary font-display text-base font-bold text-primary-foreground shadow-sm">
              K
            </div>
            <div>
              <p className="font-display text-base font-bold leading-none">Klimascope</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{copy.subtitle}</p>
            </div>
          </div>
          <div className="relative w-full max-w-md">
            <SearchBox
              query={query}
              setQuery={setQuery}
              open={searchOpen}
              setOpen={setSearchOpen}
              places={placeOptions}
              countries={countryMatches}
              loading={placesQuery.isFetching}
              unavailable={placesQuery.isError}
              language={language}
              onChoose={choosePlace}
              onChooseCountry={chooseCountry}
            />
          </div>
          <ClimateZoneGuide language={language} />
          <DataSourcesPanel language={language} />
        </div>
      </header>

      <LanguageSwitcher
        language={language}
        onChange={setLanguage}
        className={
          location ? "bottom-[calc(64dvh+1rem)] right-3 sm:bottom-4 sm:right-4" : "bottom-6 right-3"
        }
        ariaLabel={copy.languageName}
      />

      {resolvingMapClick ? (
        <div
          role="status"
          className="pointer-events-none absolute bottom-3 left-1/2 z-[1150] -translate-x-1/2 rounded-full bg-background/90 px-4 py-2 text-sm font-medium shadow-lg backdrop-blur"
        >
          {language === "de" ? "Ort wird erkannt …" : "Resolving place …"}
        </div>
      ) : null}

      {/* Klimadiagramm-Panel, erst nach Ortsauswahl */}
      {location ? (
        <section
          aria-labelledby="climate-heading"
          className="glass-panel climate-panel absolute z-[1050] bottom-3 left-1/2 flex max-h-[64dvh] w-[calc(100%-1.5rem)] max-w-[460px] -translate-x-1/2 flex-col overflow-hidden rounded-3xl animate-in fade-in slide-in-from-bottom-4 duration-300 sm:bottom-4 sm:top-auto sm:max-h-[80dvh] sm:w-[460px] sm:animate-in sm:slide-in-from-bottom-4"
        >
          <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  id="climate-heading"
                  className="truncate font-display text-xl font-bold sm:text-2xl"
                >
                  {displayedPlaceName}
                  {!isCountry && displayedCountry ? `, ${displayedCountry}` : ""}
                </h1>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                  {isCountry ? copy.countryClimateBadge : copy.climateBadge}
                </span>
                {koppen ? (
                  <span
                    title={koppen.name}
                    className="rounded-full bg-temperature/15 px-2.5 py-1 font-display text-[11px] font-bold text-temperature"
                  >
                    {koppen.code}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                {isCountry ? (
                  <>
                    <Globe className="size-3.5 shrink-0" />
                    {language === "de" ? "Gesamtes Staatsgebiet" : "Entire national territory"}
                  </>
                ) : (
                  <>
                    <MapPin className="size-3.5 shrink-0" />
                    {formatCoordinate(location.latitude, "N", "S", language)} ·{" "}
                    {formatCoordinate(
                      location.longitude,
                      language === "de" ? "O" : "E",
                      "W",
                      language,
                    )}
                    {climate?.elevation != null ? ` · ${Math.round(climate.elevation)} m` : ""}
                  </>
                )}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={copy.closeChart}
              className="shrink-0 rounded-lg"
              onClick={() => {
                mapLookupRequest.current += 1;
                setResolvingMapClick(false);
                setLocation(null);
              }}
            >
              <X />
            </Button>
          </div>

          <div className="flex items-center justify-end gap-2 px-4 pt-3 text-[11px] font-semibold sm:px-5">
            <span className="flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5">
              <span className="size-2.5 rounded-full bg-temperature" />
              {copy.temperature} °C
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5">
              <span className="size-2.5 rounded-sm bg-precipitation" />
              {copy.precipitation} mm
            </span>
          </div>

          <div className="mt-3 min-h-[300px] overflow-y-auto px-4 pb-4 sm:px-5">
            {(isCountry ? countryClimateQuery.isFetching : climateQuery.isFetching) &&
            diagramClimate ? (
              <div className="mb-2 h-1 overflow-hidden rounded-full bg-primary/10">
                <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
              </div>
            ) : null}
            {previewClimate ? (
              <p className="mb-2 text-center text-[11px] font-medium text-muted-foreground">
                {copy.preview} {previewClimate.referencePeriod.replace(" · Vorschau", "")} ·{" "}
                {selectedClimateResult?.status === "unavailable"
                  ? copy.fullDataUnavailable
                  : copy.fullDataLoading}
              </p>
            ) : climate ? (
              <p className="mb-2 text-center text-[11px] text-muted-foreground">
                {copy.monthlyMeans} · {climate.referencePeriod}
              </p>
            ) : null}
            {climateError ? (
              <InlineError
                message={climateError}
                onRetry={() =>
                  void (isCountry ? countryClimateQuery.refetch() : climateQuery.refetch())
                }
                retryLabel={copy.retry}
              />
            ) : diagramClimate ? (
              <ClimateChart
                data={diagramClimate.months}
                language={language}
                chartConfig={chartConfig}
              />
            ) : (
              <ChartSkeleton label={copy.loadingClimate} />
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat
                icon={<ThermometerSun />}
                label={copy.annualMean}
                value={
                  diagramClimate
                    ? `${formatNumber(diagramClimate.annualTemperature, language)} °C`
                    : "–"
                }
              />
              <Stat
                icon={<Droplets />}
                label={copy.annualPrecipitation}
                value={
                  diagramClimate
                    ? `${formatNumber(diagramClimate.annualPrecipitation, language)} mm`
                    : "–"
                }
              />
              <Stat
                label={copy.warmestMonth}
                value={
                  warmest
                    ? `${MONTH_LABELS[language][diagramClimate?.months.indexOf(warmest) ?? 0]} · ${formatNumber(warmest.temperature, language)} °C`
                    : "–"
                }
              />
              <Stat
                label={copy.dryMonths}
                value={diagramClimate ? String(diagramClimate.dryMonths) : "–"}
              />
            </div>

            <div className="climate-summary mt-4 rounded-2xl bg-primary/10 p-4">
              <p className="font-display text-base font-bold text-primary">
                {diagramClimate
                  ? isCountry
                    ? copy.countryClimateLabel
                    : climateSummary(diagramClimate.dryMonths, language)
                  : climateError
                    ? copy.dataUnavailable
                    : copy.evaluating}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {isCountry
                  ? copy.countryClimateSummary(displayedSpatialSampleCount)
                  : copy.summaryDescription}
              </p>
            </div>

            <dl className="mt-4 space-y-2.5 pb-1 text-sm">
              <MetaRow
                term={copy.koppenZone}
                value={koppen ? `${koppen.code} · ${koppen.name}` : "–"}
              />
              <MetaRow
                term={copy.referencePeriod}
                value={
                  climate?.referencePeriod ??
                  previewClimate?.referencePeriod ??
                  (climateError ? copy.dataUnavailable : copy.loading)
                }
              />
              <MetaRow
                term={copy.wettestMonth}
                value={
                  wettest
                    ? `${MONTH_LABELS[language][diagramClimate?.months.indexOf(wettest) ?? 0]} · ${formatNumber(wettest.precipitation, language)} mm`
                    : "–"
                }
              />
              {!isCountry ? (
                <MetaRow term={copy.timezone} value={climate?.timezone ?? "–"} />
              ) : null}
              <MetaRow
                term={copy.dataSource}
                value={
                  isCountry
                    ? copy.countryDataSource(displayedSpatialSampleCount)
                    : diagramClimate
                      ? copy.pointDataSource[diagramClimate.dataSource]
                      : copy.loading
                }
              />
              {isCountry ? (
                <MetaRow term={copy.spatialSamples} value={String(displayedSpatialSampleCount)} />
              ) : null}
            </dl>
            {koppen && koppenMeaning ? (
              <div className="climate-zone-detail mt-3">
                <p className="climate-zone-detail-label">
                  {copy.zoneMeaning} · {koppen.code} – {koppen.name}
                </p>
                <p className="mt-1 text-sm leading-5">{koppenMeaning}</p>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <footer className="pointer-events-none absolute inset-x-0 bottom-1 z-[400] px-4 text-center text-[10px] leading-4 text-foreground/55">
        {copy.footer}{" "}
        <a
          className="pointer-events-auto underline underline-offset-2"
          href="https://www.geonames.org/"
          target="_blank"
          rel="noreferrer"
        >
          GeoNames
        </a>{" "}
        (CC BY 4.0)
      </footer>
    </main>
  );
}

function LanguageSwitcher({
  language,
  onChange,
  className,
  ariaLabel,
}: {
  language: Language;
  onChange: (language: Language) => void;
  className: string;
  ariaLabel: string;
}) {
  return (
    <div className={`pointer-events-auto absolute z-[1300] ${className}`}>
      <Button
        type="button"
        variant="outline"
        aria-label={ariaLabel}
        title={ariaLabel}
        className="h-10 gap-2 border-2 border-primary bg-background px-3 font-mono text-xs font-bold text-primary shadow-[3px_3px_0_var(--ink)] hover:bg-primary hover:text-primary-foreground"
        onClick={() => onChange(language === "de" ? "en" : "de")}
      >
        <Languages className="size-4" />
        {COPY[language].languageSwitch}
      </Button>
    </div>
  );
}

function ClimateZoneGuide({ language }: { language: Language }) {
  const copy = COPY[language];
  const guideGroups = language === "de" ? KOPPEN_GUIDE_GROUPS : KOPPEN_GUIDE_GROUPS_EN;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          title={copy.guideButtonTitle}
          aria-label={copy.guideButtonLabel}
          className="size-10 shrink-0 rounded-xl px-0 text-primary hover:bg-primary/10 sm:w-auto sm:px-3"
        >
          <BookOpen className="size-4" />
          <span className="hidden sm:inline">{copy.climateButton}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        aria-describedby="koppen-guide-description"
        className="climate-guide z-[1200] flex w-[min(94vw,640px)] flex-col gap-0 overflow-hidden border-l border-border/70 bg-background/95 p-0 shadow-2xl backdrop-blur-xl sm:max-w-2xl"
      >
        <SheetHeader className="climate-guide-header shrink-0 border-b border-border/70 px-5 py-5 pr-14 text-left sm:px-7 sm:py-6">
          <div className="mb-1 flex items-center gap-2 text-primary">
            <BookOpen className="size-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              {copy.guideKicker}
            </span>
          </div>
          <SheetTitle className="font-display text-xl sm:text-2xl">{copy.guideTitle}</SheetTitle>
          <SheetDescription id="koppen-guide-description" className="leading-6">
            {copy.guideDescription}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 pb-8 sm:px-7">
          <section className="climate-guide-intro my-5 rounded-2xl border border-primary/10 bg-primary/5 p-4">
            <h3 className="font-display text-sm font-bold">{copy.guideIntroTitle}</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{copy.guideIntro}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {copy.familyTags.map((name, index) => (
                <span
                  key={name}
                  className="climate-guide-pill inline-flex items-center gap-1.5 rounded-full bg-background/80 px-2.5 py-1 text-xs"
                >
                  <strong className="font-display text-primary">
                    {String.fromCharCode(65 + index)}
                  </strong>
                  <span className="text-muted-foreground">{name}</span>
                </span>
              ))}
            </div>
          </section>

          <Accordion
            type="multiple"
            defaultValue={guideGroups.map((group) => group.family)}
            className="border-t border-border/70"
          >
            {guideGroups.map((group) => (
              <AccordionItem key={group.family} value={group.family} className="border-border/70">
                <AccordionTrigger className="gap-3 py-4 hover:no-underline">
                  <span className="climate-guide-family grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 font-display font-bold text-primary">
                    {group.family}
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block font-semibold text-foreground">{group.title}</span>
                    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                      {group.zones.length} {copy.zoneCount}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-5">
                  <p className="mb-4 text-sm leading-6 text-muted-foreground">{group.summary}</p>
                  <div className="climate-guide-letter-panel mb-4 rounded-xl bg-muted/60 p-3">
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {copy.letterHeading}
                    </h4>
                    <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                      {group.letters.map((letter) => (
                        <div key={letter.symbol} className="flex items-start gap-2 text-xs">
                          <dt className="climate-guide-letter min-w-5 rounded bg-background px-1.5 py-0.5 text-center font-mono font-bold text-primary">
                            {letter.symbol}
                          </dt>
                          <dd className="leading-5 text-muted-foreground">{letter.meaning}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="space-y-2">
                    {group.zones.map((zone) => (
                      <article
                        key={zone.code}
                        className="climate-guide-zone rounded-xl border border-border/60 bg-background/80 p-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="climate-guide-code shrink-0 rounded-md bg-primary/10 px-2 py-1 font-mono text-sm font-bold text-primary">
                            {zone.code}
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold leading-5">{zone.name}</h4>
                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                              {zone.meaning}
                            </p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <aside className="climate-guide-note mt-5 rounded-xl border border-border/60 p-3 text-xs leading-5 text-muted-foreground">
            <strong className="text-foreground">{copy.noteTitle}</strong> {copy.guideNote}
          </aside>

          <section className="mt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {copy.sources}
            </h3>
            <ul className="mt-2 space-y-2">
              {KOPPEN_SOURCES.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs leading-5 text-primary underline-offset-4 hover:underline"
                  >
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DataSourcesPanel({ language }: { language: Language }) {
  const data = COPY[language].dataPanel;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          title={data.buttonTitle}
          aria-label={data.buttonTitle}
          className="size-10 shrink-0 rounded-xl px-0 text-primary hover:bg-primary/10 sm:w-auto sm:px-3"
        >
          <Database className="size-4" />
          <span className="hidden sm:inline">{data.buttonLabel}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        aria-describedby="data-method-description"
        className="z-[1200] flex w-[min(94vw,560px)] flex-col gap-0 overflow-hidden border-r border-border/70 bg-background/95 p-0 shadow-2xl backdrop-blur-xl sm:max-w-xl"
      >
        <SheetHeader className="shrink-0 border-b border-border/70 px-5 py-5 pr-14 text-left sm:px-7 sm:py-6">
          <div className="mb-1 flex items-center gap-2 text-primary">
            <Database className="size-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">{data.kicker}</span>
          </div>
          <SheetTitle className="font-display text-xl sm:text-2xl">{data.title}</SheetTitle>
          <SheetDescription id="data-method-description" className="leading-6">
            {data.description}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 pb-8 sm:px-7">
          <div className="space-y-3 py-5">
            {data.sections.map((section, index) => (
              <section
                key={section.title}
                className="rounded-2xl border border-border/60 bg-background/75 p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 font-mono text-xs font-bold text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold">{section.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{section.body}</p>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <section className="border-t border-border/70 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {data.sourcesTitle}
            </h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {data.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs leading-5 text-primary underline-offset-4 hover:underline"
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function SearchBox({
  query,
  setQuery,
  open,
  setOpen,
  places,
  countries,
  loading,
  unavailable,
  language,
  onChoose,
  onChooseCountry,
}: {
  query: string;
  setQuery: (value: string) => void;
  open: boolean;
  setOpen: (value: boolean) => void;
  places: PlaceResult[];
  countries: CountryCatalogEntry[];
  loading: boolean;
  unavailable: boolean;
  language: Language;
  onChoose: (place: PlaceResult) => void;
  onChooseCountry: (country: CountryCatalogEntry) => void;
}) {
  const copy = COPY[language];
  return (
    <div className="relative z-[1100]">
      <Search className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={copy.searchPlaceholder}
        aria-label={copy.searchLabel}
        className="h-11 rounded-xl border-background/80 bg-background/55 pl-10 pr-10 shadow-none backdrop-blur-md"
      />
      {query ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label={copy.clearSearch}
          className="absolute right-1 top-1 size-9 rounded-lg"
          onClick={() => setQuery("")}
        >
          <X />
        </Button>
      ) : null}
      {open && query.trim().length >= 2 ? (
        <div className="absolute left-0 right-0 top-12 overflow-hidden rounded-xl border border-border/60 bg-popover/95 p-1.5 shadow-xl backdrop-blur-xl">
          {countries.length ? (
            <>
              <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {copy.countrySearchHeading}
              </p>
              {countries.map((country) => (
                <Button
                  key={country.code}
                  variant="ghost"
                  className="h-auto w-full justify-start whitespace-normal rounded-lg px-3 py-2 text-left"
                  onClick={() => onChooseCountry(country)}
                >
                  <Globe className="size-4 shrink-0 text-primary" />
                  <span>
                    <span className="block font-semibold">
                      {countryDisplayName(country, language)}
                    </span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      {copy.countrySearchDetail}
                    </span>
                  </span>
                </Button>
              ))}
              {places.length || loading ? <div className="my-1 border-t border-border/60" /> : null}
            </>
          ) : null}
          {loading ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">{copy.searching}</p>
          ) : null}
          {places.length ? (
            places.map((place) => (
              <Button
                key={place.id}
                variant="ghost"
                className="h-auto w-full justify-start whitespace-normal rounded-lg px-3 py-2 text-left"
                onClick={() => onChoose(place)}
              >
                <MapPin className="size-4 shrink-0 text-primary" />
                <span>
                  <span className="block font-semibold">{place.name}</span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {[place.admin1, place.country].filter(Boolean).join(", ")}
                  </span>
                </span>
              </Button>
            ))
          ) : !loading && unavailable && places.length === 0 ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">{copy.placeSearchUnavailable}</p>
          ) : !loading && countries.length === 0 ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">{copy.noPlace}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ClimateChart({
  data,
  language,
  chartConfig,
}: {
  data: Array<{ month: string; temperature: number; precipitation: number }>;
  language: Language;
  chartConfig: ChartConfig;
}) {
  const copy = COPY[language];
  const chartData = data.map((month, index) => ({
    ...month,
    month: MONTH_LABELS[language][index] ?? month.month,
  }));
  const highestRainfall = Math.max(...data.map((month) => month.precipitation), 0);
  const rainfallMaximum = Math.max(100, Math.ceil(highestRainfall / 100) * 100);
  const rainfallTicks = Array.from(
    { length: rainfallMaximum / 100 + 1 },
    (_, index) => index * 100,
  );

  return (
    <ChartContainer config={chartConfig} className="mx-auto h-[300px] w-full min-w-0 aspect-auto">
      <ComposedChart data={chartData} margin={{ top: 16, right: 0, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="4 4" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
        <YAxis
          yAxisId="rain"
          domain={[0, rainfallMaximum]}
          ticks={rainfallTicks}
          interval={0}
          tickLine={false}
          axisLine={false}
          tick={<RainTick />}
          width={38}
        />
        <YAxis
          yAxisId="temp"
          orientation="right"
          tickLine={false}
          axisLine={false}
          width={24}
          unit="°"
        />
        <Tooltip
          cursor={{ fill: "var(--muted)" }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <div className="rounded-lg border border-border/60 bg-popover/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
                <p className="mb-1 font-semibold">{label}</p>
                <p className="text-temperature">
                  {copy.temperature}:{" "}
                  {formatNumber(
                    Number(payload.find((item) => item.dataKey === "temperature")?.value ?? 0),
                    language,
                  )}{" "}
                  °C
                </p>
                <p className="text-precipitation">
                  {copy.precipitation}:{" "}
                  {formatNumber(
                    Number(payload.find((item) => item.dataKey === "precipitation")?.value ?? 0),
                    language,
                  )}{" "}
                  mm
                </p>
              </div>
            ) : null
          }
        />
        <Bar
          yAxisId="rain"
          dataKey="precipitation"
          fill="var(--color-precipitation)"
          radius={[5, 5, 0, 0]}
          maxBarSize={32}
        />
        <Line
          yAxisId="temp"
          type="monotone"
          dataKey="temperature"
          stroke="var(--color-temperature)"
          strokeWidth={3}
          dot={{ r: 3, fill: "var(--temperature)", stroke: "var(--card)", strokeWidth: 2 }}
          activeDot={{ r: 5 }}
        />
      </ComposedChart>
    </ChartContainer>
  );
}

function RainTick({
  x = 0,
  y = 0,
  payload = { value: 0 },
}: {
  x?: number;
  y?: number;
  payload?: { value: number };
}) {
  return (
    <text x={x} y={y} textAnchor="end" fontSize={11} className="fill-muted-foreground">
      <tspan x={x} dy="-0.3em">
        {payload.value}
      </tspan>
      <tspan x={x} dy="1.2em" opacity={0.65}>
        mm
      </tspan>
    </text>
  );
}

function Stat({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="climate-stat rounded-2xl border border-background/80 bg-background/45 p-3.5">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-muted-foreground">
        {icon ? <span className="[&_svg]:size-3.5 [&_svg]:text-primary">{icon}</span> : null}
        {label}
      </p>
      <p className="mt-1 font-display text-base font-bold sm:text-lg">{value}</p>
    </div>
  );
}
function MetaRow({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
function MapSkeleton({ label }: { label: string }) {
  return (
    <div className="grid h-full w-full place-items-center bg-map-water">
      <div className="text-center text-sm text-muted-foreground">
        <LocateFixed className="mx-auto mb-2 size-5 animate-pulse text-primary" />
        {label}
      </div>
    </div>
  );
}
function ChartSkeleton({ label }: { label: string }) {
  return <div className="h-[300px] animate-pulse rounded-xl bg-muted/50" aria-label={label} />;
}
function InlineError({
  message,
  onRetry,
  retryLabel,
}: {
  message: string;
  onRetry: () => void;
  retryLabel: string;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-[290px] flex-col items-center justify-center rounded-xl bg-destructive/10 p-6 text-center text-sm text-destructive"
    >
      <AlertCircle className="mb-2 size-5" />
      <p>{message}</p>
      <Button variant="outline" className="mt-4" onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  );
}
function PageError({ message }: { message: string }) {
  const [language, setLanguage] = useState<Language>("de");
  useEffect(() => {
    if (window.localStorage.getItem("klimascope-language") === "en") setLanguage("en");
  }, []);
  return (
    <main className="grid min-h-screen place-items-center bg-background p-6">
      <div className="max-w-md text-center">
        <AlertCircle className="mx-auto size-8 text-destructive" />
        <h1 className="mt-3 font-display text-2xl font-bold">{COPY[language].startupError}</h1>
        <p className="mt-2 text-muted-foreground">{message}</p>
        <Button className="mt-5" onClick={() => window.location.reload()}>
          {COPY[language].retry}
        </Button>
      </div>
    </main>
  );
}

function isClimateQueryKey(queryKey: QueryKey): boolean {
  return ["climate", "climate-preview", "country-climate", "country-climate-preview"].includes(
    String(queryKey[0]),
  );
}

function isClimateDataResult(value: unknown): value is ClimateDataResult {
  if (!value || typeof value !== "object" || !("status" in value)) return false;
  if (
    value.status !== "success" ||
    !("data" in value) ||
    !value.data ||
    typeof value.data !== "object"
  ) {
    return false;
  }
  const data = value.data as Partial<ClimateData>;
  return (
    typeof data.referencePeriod === "string" &&
    (data.dataSource === "open-meteo" ||
      data.dataSource === "nasa-power" ||
      data.dataSource === "copernicus") &&
    typeof data.annualTemperature === "number" &&
    typeof data.annualPrecipitation === "number" &&
    Array.isArray(data.months) &&
    data.months.length === 12 &&
    data.months.every(
      (month) =>
        month &&
        typeof month.month === "string" &&
        typeof month.temperature === "number" &&
        typeof month.precipitation === "number",
    )
  );
}

function restoreClimateQueryCache(queryClient: QueryClient) {
  try {
    const serialized = window.localStorage.getItem(CLIMATE_CACHE_STORAGE_KEY);
    if (!serialized) return;
    const stored = JSON.parse(serialized) as PersistedClimateCache;
    const recentEntries = Object.entries(stored)
      .filter(
        ([key, entry]) =>
          Date.now() - entry.savedAt <= PERSISTED_CLIMATE_MAX_AGE_MS &&
          isClimateDataResult(entry.result) &&
          Array.isArray(JSON.parse(key)),
      )
      .sort(([, a], [, b]) => b.savedAt - a.savedAt)
      .slice(0, MAX_PERSISTED_CLIMATE_ENTRIES);
    for (const [serializedKey, entry] of recentEntries) {
      const queryKey = JSON.parse(serializedKey) as QueryKey;
      const currentState = queryClient.getQueryState(queryKey);
      if (!currentState || currentState.dataUpdatedAt < entry.savedAt) {
        queryClient.setQueryData(queryKey, entry.result, { updatedAt: entry.savedAt });
      }
    }
  } catch {
    window.localStorage.removeItem(CLIMATE_CACHE_STORAGE_KEY);
  }
}

function persistClimateQueryCache(queryClient: QueryClient) {
  try {
    const entries: PersistedClimateCache = {};
    for (const query of queryClient.getQueryCache().getAll()) {
      if (!isClimateQueryKey(query.queryKey) || !isClimateDataResult(query.state.data)) continue;
      entries[JSON.stringify(query.queryKey)] = {
        savedAt: query.state.dataUpdatedAt || Date.now(),
        result: query.state.data,
      };
    }
    const compactEntries = Object.fromEntries(
      Object.entries(entries)
        .sort(([, a], [, b]) => b.savedAt - a.savedAt)
        .slice(0, MAX_PERSISTED_CLIMATE_ENTRIES),
    );
    window.localStorage.setItem(CLIMATE_CACHE_STORAGE_KEY, JSON.stringify(compactEntries));
  } catch {
    // Storage can be unavailable or full; the in-memory query cache still works.
  }
}

function formatNumber(value: number, language: Language) {
  return new Intl.NumberFormat(language === "de" ? "de-DE" : "en-US", {
    maximumFractionDigits: 1,
  }).format(value);
}
function normalizePlaceSearch(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim();
}
function countryDisplayName(country: CountryCatalogEntry, language: Language) {
  return language === "de" ? country.de : country.en;
}
function localizedCountryName(countryCode: string | undefined, language: Language) {
  if (!countryCode) return undefined;
  try {
    const name = new Intl.DisplayNames([language === "de" ? "de" : "en"], {
      type: "region",
    }).of(countryCode.toUpperCase());
    return name && name !== countryCode.toUpperCase() ? name : undefined;
  } catch {
    return undefined;
  }
}
function formatCoordinate(value: number, positive: string, negative: string, language: Language) {
  return `${formatNumber(Math.abs(value), language)}° ${value >= 0 ? positive : negative}`;
}
function climateSummary(dryMonths: number, language: Language) {
  const labels = COPY[language].summary;
  if (dryMonths === 0) return labels[0];
  if (dryMonths <= 3) return labels[1];
  if (dryMonths <= 7) return labels[2];
  return labels[3];
}

type KoppenZone = { code: string; name: string };

function koppenClimate(
  months: Array<{ temperature: number; precipitation: number }>,
  latitude: number,
  language: Language,
): KoppenZone | null {
  if (months.length !== 12) return null;
  const temps = months.map((m) => m.temperature);
  const precs = months.map((m) => m.precipitation);
  const mat = temps.reduce((a, b) => a + b, 0) / 12;
  const map = precs.reduce((a, b) => a + b, 0);
  const tHot = Math.max(...temps);
  const tCold = Math.min(...temps);
  const pMin = Math.min(...precs);

  // Sommerhalbjahr: NH Apr–Sep (Index 3–8), SH Okt–Mär
  const summerIdx = latitude >= 0 ? [3, 4, 5, 6, 7, 8] : [0, 1, 2, 9, 10, 11];
  const winterIdx = latitude >= 0 ? [0, 1, 2, 9, 10, 11] : [3, 4, 5, 6, 7, 8];
  const pSummer = summerIdx.reduce((a, i) => a + precs[i]!, 0);
  const pWinter = map - pSummer;

  // Ariditätsgrenze
  const pTh = pSummer >= 0.7 * map ? 2 * mat : pWinter >= 0.7 * map ? 2 * mat + 28 : 2 * mat + 14;

  let code: string;
  if (map < 10 * pTh) {
    // B-Klimate
    code = (map < 5 * pTh ? "BW" : "BS") + (mat >= 18 ? "h" : "k");
  } else if (tCold >= 18) {
    // A-Klimate
    if (pMin >= 60) code = "Af";
    else if (pMin >= 100 - map / 25) code = "Am";
    else {
      const driestSummer = Math.min(...summerIdx.map((i) => precs[i]!));
      const driestWinter = Math.min(...winterIdx.map((i) => precs[i]!));
      code = driestWinter <= driestSummer ? "Aw" : "As";
    }
  } else if (tHot < 10) {
    // E-Klimate
    code = tHot >= 0 ? "ET" : "EF";
  } else {
    // C- oder D-Klimate
    const main = tCold > -3 ? "C" : "D";
    const driestSummer = Math.min(...summerIdx.map((i) => precs[i]!));
    const wettestSummer = Math.max(...summerIdx.map((i) => precs[i]!));
    const driestWinter = Math.min(...winterIdx.map((i) => precs[i]!));
    const wettestWinter = Math.max(...winterIdx.map((i) => precs[i]!));
    let second = "f";
    if (driestWinter < wettestSummer / 10) second = "w";
    else if (driestSummer < 40 && driestSummer < wettestWinter / 3) second = "s";
    let third: string;
    if (tHot >= 22) third = "a";
    else if (temps.filter((t) => t >= 10).length >= 4) third = "b";
    else if (main === "D" && tCold < -38) third = "d";
    else third = "c";
    code = main + second + third;
  }
  const names = language === "de" ? KOPPEN_NAMES : KOPPEN_NAMES_EN;
  return { code, name: names[code] ?? (language === "de" ? "Klimazone" : "Climate zone") };
}
