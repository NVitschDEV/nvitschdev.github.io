type PlaceRecord = [
  latitude: number,
  longitude: number,
  name: string,
  countryCode: string,
  country: string,
  population: number,
  featureCode: string,
];

type PlaceTile = { v: 1; places: PlaceRecord[] };

export type OfflinePlace = {
  name: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
};

export type OfflinePlaceSearchResult = OfflinePlace & {
  id: number;
  featureCode: string;
  population: number;
};

const LAT_TILE_SIZE = 2;
const LON_TILE_SIZE = 2;
const PLACE_DATA_VERSION = "2026-09-26-de";
const tilePromises = new Map<string, Promise<PlaceTile | null>>();
let corePromise: Promise<PlaceTile | null> | undefined;

function formatTileKey(latitudeIndex: number, longitudeIndex: number): string {
  return `${String(latitudeIndex).padStart(2, "0")}_${String(longitudeIndex).padStart(3, "0")}`;
}

function tileKey(latitude: number, longitude: number): string {
  const latitudeIndex = Math.min(44, Math.max(0, Math.floor((latitude + 90) / LAT_TILE_SIZE)));
  const longitudeIndex = Math.min(44, Math.max(0, Math.floor((longitude + 180) / LON_TILE_SIZE)));
  return formatTileKey(latitudeIndex, longitudeIndex);
}

async function fetchTile(filename: string): Promise<PlaceTile | null> {
  if (typeof window === "undefined") return null;
  try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}place-tiles/${filename}.json.gz?v=${PLACE_DATA_VERSION}`,
      {
        cache: "force-cache",
      },
    );
    if (!response.ok || !response.body) return null;
    const contentEncoding = response.headers.get("Content-Encoding")?.toLowerCase() ?? "";
    let data: PlaceTile;
    if (contentEncoding.split(",").some((encoding) => encoding.trim() === "gzip")) {
      data = (await response.json()) as PlaceTile;
    } else {
      if (typeof DecompressionStream === "undefined") return null;
      const decompressed = response.body.pipeThrough(new DecompressionStream("gzip"));
      data = (await new Response(decompressed).json()) as PlaceTile;
    }
    return data.v === 1 && Array.isArray(data.places) ? data : null;
  } catch {
    return null;
  }
}

function loadTile(key: string): Promise<PlaceTile | null> {
  let request = tilePromises.get(key);
  if (!request) {
    request = fetchTile(key);
    tilePromises.set(key, request);
  }
  return request;
}

function loadCore(): Promise<PlaceTile | null> {
  corePromise ??= fetchTile("cities-core");
  return corePromise;
}

export async function searchOfflinePlaces(
  query: string,
  limit = 6,
): Promise<OfflinePlaceSearchResult[]> {
  const term = normalizePlaceName(query);
  if (term.length < 2) return [];

  const core = await loadCore();
  if (!core) return [];

  return core.places
    .filter((place) => normalizePlaceName(place[2]).includes(term))
    .sort((a, b) => {
      const aName = normalizePlaceName(a[2]);
      const bName = normalizePlaceName(b[2]);
      const aExact = aName === term;
      const bExact = bName === term;
      if (aExact !== bExact) return aExact ? -1 : 1;
      const aStarts = aName.startsWith(term);
      const bStarts = bName.startsWith(term);
      if (aStarts !== bStarts) return aStarts ? -1 : 1;
      return b[5] - a[5];
    })
    .slice(0, Math.max(1, limit))
    .map((place) => ({
      id: -(
        Math.round((place[0] + 90) * 10_000) * 10_000_000 +
        Math.round((place[1] + 180) * 10_000) +
        1
      ),
      name: place[2],
      countryCode: place[3],
      country: place[4],
      latitude: place[0],
      longitude: place[1],
      population: place[5],
      featureCode: place[6],
    }));
}

function distanceKm(latitude: number, longitude: number, place: PlaceRecord): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDifference = radians(place[0] - latitude);
  const longitudeDifference = radians(place[1] - longitude);
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(radians(latitude)) *
      Math.cos(radians(place[0])) *
      Math.sin(longitudeDifference / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function normalizePlaceName(name: string): string {
  return name.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase("de").trim();
}

function closestPlace(
  places: PlaceRecord[],
  latitude: number,
  longitude: number,
  radiusKm: number,
  eligible?: (place: PlaceRecord) => boolean,
): PlaceRecord | null {
  let closest: PlaceRecord | null = null;
  let closestDistance = radiusKm;
  for (const place of places) {
    if (eligible && !eligible(place)) continue;
    const distance = distanceKm(latitude, longitude, place);
    if (distance <= closestDistance) {
      closest = place;
      closestDistance = distance;
    }
  }
  return closest;
}

function neighboringTiles(latitude: number, longitude: number, radiusKm: number): string[] {
  const latitudeRange = radiusKm / 110.574;
  const longitudeRange = radiusKm / Math.max(15, 111.32 * Math.cos((latitude * Math.PI) / 180));
  const keys = new Set<string>();
  const latitudeTileCount = 180 / LAT_TILE_SIZE;
  const longitudeTileCount = 360 / LON_TILE_SIZE;
  const minLatitudeIndex = Math.max(0, Math.floor((latitude - latitudeRange + 90) / LAT_TILE_SIZE));
  const maxLatitudeIndex = Math.min(
    latitudeTileCount - 1,
    Math.floor((latitude + latitudeRange + 90) / LAT_TILE_SIZE),
  );
  const minLongitudeIndex = Math.floor((longitude - longitudeRange + 180) / LON_TILE_SIZE);
  const maxLongitudeIndex = Math.floor((longitude + longitudeRange + 180) / LON_TILE_SIZE);
  for (let latIndex = minLatitudeIndex; latIndex <= maxLatitudeIndex; latIndex += 1) {
    for (
      let rawLongitudeIndex = minLongitudeIndex;
      rawLongitudeIndex <= maxLongitudeIndex;
      rawLongitudeIndex += 1
    ) {
      const longitudeIndex =
        ((rawLongitudeIndex % longitudeTileCount) + longitudeTileCount) % longitudeTileCount;
      keys.add(formatTileKey(latIndex, longitudeIndex));
    }
  }
  keys.add(tileKey(latitude, longitude));
  return [...keys];
}

function toOfflinePlace(place: PlaceRecord | null): OfflinePlace | null {
  if (!place) return null;
  return {
    latitude: place[0],
    longitude: place[1],
    name: place[2],
    country: place[4],
    countryCode: place[3],
  };
}

/** Uses a warmed city index first at low zoom, then nearby fully detailed settlement tiles. */
export async function findOfflineMapPlace(point: {
  latitude: number;
  longitude: number;
  zoom: number;
  preferredNames?: string[] | undefined;
}): Promise<OfflinePlace | null> {
  const lowZoom = point.zoom <= 5;
  const majorCityRadiusKm = point.zoom <= 3 ? 200 : point.zoom <= 4 ? 100 : 50;
  const localRadiusKm = lowZoom ? Math.min(50, majorCityRadiusKm) : point.zoom >= 9 ? 15 : 35;

  if (point.preferredNames?.length) {
    const preferredNames = new Set(point.preferredNames.map(normalizePlaceName));
    const keys = neighboringTiles(point.latitude, point.longitude, localRadiusKm);
    const tiles = await Promise.all(keys.map(loadTile));
    const place = closestPlace(
      tiles.flatMap((tile) => tile?.places ?? []),
      point.latitude,
      point.longitude,
      localRadiusKm,
      (candidate) => preferredNames.has(normalizePlaceName(candidate[2])),
    );
    if (place) return toOfflinePlace(place);
  }

  if (lowZoom) {
    // Do not start a large global-index download because of a map click. Search
    // can warm this index on demand; until then, reverse geocoding handles clicks.
    const core = corePromise ? await corePromise : null;
    const city = core
      ? (closestPlace(
          core.places,
          point.latitude,
          point.longitude,
          majorCityRadiusKm,
          (place) => place[5] >= 50_000 || place[6] === "PPLC",
        ) ??
        closestPlace(
          core.places,
          point.latitude,
          point.longitude,
          majorCityRadiusKm,
          (place) => place[5] >= 10_000 || ["PPLA", "PPLA2"].includes(place[6]),
        ))
      : null;
    if (city) return toOfflinePlace(city);
  }

  const keys = neighboringTiles(point.latitude, point.longitude, localRadiusKm);
  const tiles = await Promise.all(keys.map(loadTile));
  const localPlaces = tiles.flatMap((tile) => tile?.places ?? []);
  return toOfflinePlace(closestPlace(localPlaces, point.latitude, point.longitude, localRadiusKm));
}
