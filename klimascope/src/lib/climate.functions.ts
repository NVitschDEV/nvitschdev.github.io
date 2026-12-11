import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import countryCatalog from "./country-catalog.json";
import countrySamples from "./country-samples.json";

const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

const searchSchema = z.object({
  query: z.string().trim().min(2).max(100),
  language: z.enum(["de", "en"]).default("de"),
});

export type ClimateMonth = {
  month: string;
  temperature: number;
  precipitation: number;
};

export type ClimateDataSource = "open-meteo" | "nasa-power" | "copernicus";

export type ClimateData = {
  latitude: number;
  longitude: number;
  elevation: number | null;
  timezone: string;
  annualTemperature: number;
  annualPrecipitation: number;
  dryMonths: number;
  months: ClimateMonth[];
  referencePeriod: string;
  dataSource: ClimateDataSource;
  spatialSampleCount?: number;
};

type ClimateApiResponse = {
  latitude: number;
  longitude: number;
  elevation?: number;
  timezone?: string;
  daily?: {
    time?: string[];
    temperature_2m_mean?: Array<number | null>;
    precipitation_sum?: Array<number | null>;
  };
};

type NasaPowerResponse = {
  geometry?: { coordinates?: [number, number, number?] };
  header?: { fill_value?: number };
  properties?: { parameter?: Record<string, Record<string, number>> };
};

type ClimatePeriodAggregate = {
  latitude: number;
  longitude: number;
  elevation: number | null;
  timezone: string;
  months: Array<{
    temperatureSum: number;
    temperatureCount: number;
    precipitationSum: number;
    years: number;
  }>;
};

export type ClimateDataResult =
  { status: "success"; data: ClimateData } | { status: "unavailable"; message: string };

export type PlaceResult = {
  id: number;
  name: string;
  country: string;
  countryCode?: string | undefined;
  admin1: string | null;
  latitude: number;
  longitude: number;
  elevation: number | null;
  featureCode?: string | undefined;
};

export type MapPlaceResult = {
  name: string;
  country: string;
  countryCode?: string | undefined;
  latitude: number;
  longitude: number;
};

const MONTHS = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const FAST_PREVIEW_PERIOD = {
  startDate: "2016-01-01",
  endDate: "2020-12-31",
  label: "2016–2020",
} as const;
const CLIMATE_PERIODS = [
  { startDate: "1991-01-01", endDate: "2005-12-31", label: "1991–2005" },
  { startDate: "2006-01-01", endDate: "2015-12-31", label: "2006–2015" },
  FAST_PREVIEW_PERIOD,
] as const;

const CACHE_DURATION_MS = 12 * 60 * 60 * 1000;
const NASA_CACHE_DURATION_MS = 30 * 24 * 60 * 60 * 1000;
const MAP_PLACE_CACHE_DURATION_MS = 24 * 60 * 60 * 1000;
const COUNTRY_PREVIEW_SAMPLE_COUNT = 12;
const COUNTRY_PERIOD_CONCURRENCY = 2;

const climateCache = new Map<string, { expiresAt: number; value: ClimateData }>();
const climatePeriodCache = new Map<string, { expiresAt: number; value: ClimatePeriodAggregate }>();
const climatePeriodInflight = new Map<string, Promise<ClimatePeriodAggregate>>();
const nasaPeriodCache = new Map<string, { expiresAt: number; value: ClimatePeriodAggregate }>();
const nasaPeriodInflight = new Map<string, Promise<ClimatePeriodAggregate>>();
const nasaClimateCache = new Map<string, { expiresAt: number; value: ClimateData }>();
const nasaClimateInflight = new Map<string, Promise<ClimateData>>();
const inflight = new Map<string, Promise<ClimateData>>();
const countryClimateCache = new Map<string, { expiresAt: number; value: ClimateData }>();
const countryClimateInflight = new Map<string, Promise<ClimateData>>();
const countryPeriodCache = new Map<string, { expiresAt: number; value: ClimatePeriodAggregate }>();
const countryPeriodInflight = new Map<string, Promise<ClimatePeriodAggregate>>();
const mapPlaceCache = new Map<string, { expiresAt: number; value: MapPlaceResult | null }>();
let reverseGeocodeQueue = Promise.resolve();
let lastReverseGeocodeRequestAt = 0;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchClimateResponse(params: URLSearchParams): Promise<Response> {
  // Use only historical ERA5-Land here; alternate providers are explicitly
  // selected by the caller so result data is never silently blended.
  return fetch(`https://archive-api.open-meteo.com/v1/archive?${params}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(45_000),
  });
}

function retryDelayMs(response: Response, attempt: number): number | null {
  if (response.status === 429) {
    const retryAfter = response.headers.get("retry-after");
    if (!retryAfter) return null;
    const seconds = Number(retryAfter);
    const retryAt = Number.isFinite(seconds) ? Date.now() + seconds * 1000 : Date.parse(retryAfter);
    if (!Number.isFinite(retryAt)) return null;
    return Math.min(8_000, Math.max(0, retryAt - Date.now()));
  }
  return response.status >= 500 ? 500 * 2 ** attempt : null;
}

async function requestClimateResponse(params: URLSearchParams): Promise<Response> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    let response: Response;
    try {
      response = await fetchClimateResponse(params);
    } catch (error) {
      if (attempt === 2) throw error;
      await sleep(500 * 2 ** attempt);
      continue;
    }
    if (response.ok || (response.status !== 429 && response.status < 500)) return response;
    const delay = retryDelayMs(response, attempt);
    // Do not hammer a rate-limited provider when it gives no Retry-After guidance.
    if (delay === null || attempt === 2) return response;
    await sleep(delay);
  }
  throw new Error("Die Klimadaten sind vorübergehend nicht verfügbar.");
}

async function fetchClimatePeriod(
  latitude: number,
  longitude: number,
  startDate: string,
  endDate: string,
): Promise<ClimateApiResponse> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: startDate,
    end_date: endDate,
    daily: "temperature_2m_mean,precipitation_sum",
    timezone: "auto",
  });
  const response = await requestClimateResponse(params);
  if (!response.ok) {
    throw new Error(`Klimadaten konnten nicht geladen werden (${response.status}).`);
  }
  return (await response.json()) as ClimateApiResponse;
}

async function loadClimatePeriodAggregate(
  latitude: number,
  longitude: number,
  period: { startDate: string; endDate: string },
): Promise<ClimatePeriodAggregate> {
  const cacheKey = `${latitude.toFixed(3)},${longitude.toFixed(3)}:${period.startDate}`;
  const cached = climatePeriodCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const pending = climatePeriodInflight.get(cacheKey);
  if (pending) return pending;

  const task = (async () => {
    const payload = await fetchClimatePeriod(latitude, longitude, period.startDate, period.endDate);
    const dates = payload.daily?.time ?? [];
    const temperatures = payload.daily?.temperature_2m_mean ?? [];
    const precipitation = payload.daily?.precipitation_sum ?? [];
    if (!dates.length) throw new Error("Für diesen Ort sind keine Klimadaten verfügbar.");

    const buckets = MONTHS.map(() => ({
      temperatureSum: 0,
      temperatureCount: 0,
      precipitationSum: 0,
      years: new Set<number>(),
    }));
    dates.forEach((date, index) => {
      const month = Number(date.slice(5, 7)) - 1;
      const year = Number(date.slice(0, 4));
      const bucket = buckets[month];
      if (!bucket) return;
      const temperature = temperatures[index];
      const rain = precipitation[index];
      if (typeof temperature === "number") {
        bucket.temperatureSum += temperature;
        bucket.temperatureCount += 1;
      }
      if (typeof rain === "number") bucket.precipitationSum += rain;
      bucket.years.add(year);
    });

    const result: ClimatePeriodAggregate = {
      latitude: payload.latitude,
      longitude: payload.longitude,
      elevation: typeof payload.elevation === "number" ? payload.elevation : null,
      timezone: payload.timezone ?? "UTC",
      months: buckets.map((bucket) => ({
        temperatureSum: bucket.temperatureSum,
        temperatureCount: bucket.temperatureCount,
        precipitationSum: bucket.precipitationSum,
        years: bucket.years.size,
      })),
    };
    climatePeriodCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_DURATION_MS,
      value: result,
    });
    return result;
  })();

  climatePeriodInflight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    climatePeriodInflight.delete(cacheKey);
  }
}

function climateDataFromPeriods(
  periods: ClimatePeriodAggregate[],
  referencePeriod: string,
  dataSource: ClimateDataSource = "open-meteo",
): ClimateData {
  const firstPeriod = periods[0];
  if (!firstPeriod) throw new Error("Für diesen Ort sind keine Klimadaten verfügbar.");
  const months = MONTHS.map((month, index) => {
    const parts: ClimatePeriodAggregate["months"][number][] = periods.flatMap((period) => {
      const part = period.months[index];
      return part ? [part] : [];
    });
    const temperatureSum = parts.reduce((sum, part) => sum + part.temperatureSum, 0);
    const temperatureCount = parts.reduce((sum, part) => sum + part.temperatureCount, 0);
    const precipitationSum = parts.reduce((sum, part) => sum + part.precipitationSum, 0);
    const yearCount = parts.reduce((sum, part) => sum + part.years, 0);
    return {
      month,
      temperature: Number((temperatureSum / Math.max(temperatureCount, 1)).toFixed(1)),
      precipitation: Number((precipitationSum / Math.max(yearCount, 1)).toFixed(1)),
    };
  });
  return {
    latitude: firstPeriod.latitude,
    longitude: firstPeriod.longitude,
    elevation: firstPeriod.elevation,
    timezone: firstPeriod.timezone,
    annualTemperature: Number(
      (months.reduce((sum, month) => sum + month.temperature, 0) / 12).toFixed(1),
    ),
    annualPrecipitation: Math.round(months.reduce((sum, month) => sum + month.precipitation, 0)),
    dryMonths: months.filter((month) => month.precipitation < month.temperature * 2).length,
    months,
    referencePeriod,
    dataSource,
  };
}

async function loadNasaPowerPeriodAggregate(
  latitude: number,
  longitude: number,
  period: { startDate: string; endDate: string },
): Promise<ClimatePeriodAggregate> {
  const cacheKey = `${latitude.toFixed(6)},${longitude.toFixed(6)}:${period.startDate}:${period.endDate}`;
  const cached = nasaPeriodCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const pending = nasaPeriodInflight.get(cacheKey);
  if (pending) return pending;

  const task = (async () => {
    const start = period.startDate.replaceAll("-", "");
    const end = period.endDate.replaceAll("-", "");
    const params = new URLSearchParams({
      parameters: "T2M,PRECTOTCORR",
      community: "RE",
      longitude: String(longitude),
      latitude: String(latitude),
      start,
      end,
      format: "JSON",
    });
    const response = await fetch(`https://power.larc.nasa.gov/api/temporal/daily/point?${params}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      throw new Error(`NASA POWER Klimadaten konnten nicht geladen werden (${response.status}).`);
    }
    const payload = (await response.json()) as NasaPowerResponse;
    const parameters = payload.properties?.parameter;
    const temperatures = parameters?.["T2M"];
    const precipitation = parameters?.["PRECTOTCORR"];
    if (!temperatures || !precipitation) {
      throw new Error(
        "NASA POWER hat für diesen Punkt keine Temperatur- und Niederschlagsdaten geliefert.",
      );
    }

    const fillValue = payload.header?.fill_value ?? -999;
    const buckets = MONTHS.map(() => ({
      temperatureSum: 0,
      temperatureCount: 0,
      precipitationSum: 0,
      years: new Set<number>(),
    }));
    for (const [date, temperature] of Object.entries(temperatures)) {
      if (date.length !== 8) continue;
      const monthIndex = Number(date.slice(4, 6)) - 1;
      const year = Number(date.slice(0, 4));
      const bucket = buckets[monthIndex];
      if (
        !bucket ||
        year < Number(period.startDate.slice(0, 4)) ||
        year > Number(period.endDate.slice(0, 4))
      ) {
        continue;
      }
      const rain = precipitation[date];
      if (Number.isFinite(temperature) && temperature !== fillValue) {
        bucket.temperatureSum += temperature;
        bucket.temperatureCount += 1;
      }
      if (typeof rain === "number" && Number.isFinite(rain) && rain !== fillValue) {
        bucket.precipitationSum += rain;
      }
      bucket.years.add(year);
    }
    if (buckets.every((bucket) => bucket.temperatureCount === 0)) {
      throw new Error(
        "NASA POWER hat für diesen Punkt keine gültigen täglichen Klimawerte geliefert.",
      );
    }

    const result: ClimatePeriodAggregate = {
      latitude,
      longitude,
      elevation: payload.geometry?.coordinates?.[2] ?? null,
      timezone: "UTC",
      months: buckets.map((bucket) => ({
        temperatureSum: bucket.temperatureSum,
        temperatureCount: bucket.temperatureCount,
        precipitationSum: bucket.precipitationSum,
        years: bucket.years.size,
      })),
    };
    nasaPeriodCache.set(cacheKey, {
      expiresAt: Date.now() + NASA_CACHE_DURATION_MS,
      value: result,
    });
    return result;
  })();

  nasaPeriodInflight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    nasaPeriodInflight.delete(cacheKey);
  }
}

async function loadNasaPowerClimateData(latitude: number, longitude: number): Promise<ClimateData> {
  const cacheKey = `nasa-power:${latitude.toFixed(6)},${longitude.toFixed(6)}:1991-2020`;
  const cached = nasaClimateCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const pending = nasaClimateInflight.get(cacheKey);
  if (pending) return pending;

  const task = (async () => {
    const aggregate = await loadNasaPowerPeriodAggregate(latitude, longitude, {
      startDate: "1991-01-01",
      endDate: "2020-12-31",
    });
    const result = climateDataFromPeriods([aggregate], "1991–2020", "nasa-power");
    nasaClimateCache.set(cacheKey, {
      expiresAt: Date.now() + NASA_CACHE_DURATION_MS,
      value: result,
    });
    return result;
  })();

  nasaClimateInflight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    nasaClimateInflight.delete(cacheKey);
  }
}

export const getClimateData = createServerFn({ method: "GET" })
  .validator((input) => coordinatesSchema.parse(input))
  .handler(async ({ data }): Promise<ClimateDataResult> => {
    const cacheKey = `point:${data.latitude.toFixed(6)},${data.longitude.toFixed(6)}`;
    const cached = climateCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return { status: "success", data: cached.value };
    const pending = inflight.get(cacheKey);
    const task = pending ?? loadClimateData(cacheKey, data, cached?.value);
    if (!pending) inflight.set(cacheKey, task);
    try {
      return { status: "success", data: await task };
    } catch (error) {
      return {
        status: "unavailable",
        message:
          error instanceof Error
            ? error.message
            : "Die Klimadaten sind vorübergehend nicht verfügbar.",
      };
    } finally {
      if (!pending) inflight.delete(cacheKey);
    }
  });

export const getClimatePreview = createServerFn({ method: "GET" })
  .validator((input) => coordinatesSchema.parse(input))
  .handler(async ({ data }): Promise<ClimateDataResult> => {
    const cacheKey = `point:${data.latitude.toFixed(6)},${data.longitude.toFixed(6)}`;
    const cached = climateCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return { status: "success", data: cached.value };
    try {
      const aggregate = await loadClimatePeriodAggregate(
        data.latitude,
        data.longitude,
        FAST_PREVIEW_PERIOD,
      );
      return {
        status: "success",
        data: climateDataFromPeriods([aggregate], `${FAST_PREVIEW_PERIOD.label} · Vorschau`),
      };
    } catch (error) {
      try {
        const aggregate = await loadNasaPowerPeriodAggregate(data.latitude, data.longitude, {
          startDate: FAST_PREVIEW_PERIOD.startDate,
          endDate: FAST_PREVIEW_PERIOD.endDate,
        });
        return {
          status: "success",
          data: climateDataFromPeriods(
            [aggregate],
            `${FAST_PREVIEW_PERIOD.label} · Vorschau`,
            "nasa-power",
          ),
        };
      } catch {
        return {
          status: "unavailable",
          message:
            error instanceof Error
              ? error.message
              : "Die Klimadaten sind vorübergehend nicht verfügbar.",
        };
      }
    }
  });

export const getCountryClimateData = createServerFn({ method: "GET" })
  .validator((input) =>
    z
      .object({ countryCode: z.string().length(2), preview: z.boolean().default(false) })
      .parse(input),
  )
  .handler(async ({ data }): Promise<ClimateDataResult> => {
    const country = countryCatalog.find((candidate) => candidate.code === data.countryCode);
    const samples = countrySamples.find((candidate) => candidate.code === data.countryCode)
      ?.samples as Array<[number, number, number]> | undefined;
    if (!country || !samples?.length) {
      return {
        status: "unavailable",
        message: "Für dieses Land sind keine flächenweiten Klimadaten verfügbar.",
      };
    }

    const samplesToUse = data.preview ? selectCountryPreviewSamples(samples) : samples;
    const cacheKey = `country:${country.code}:1991-2020`;
    const cached = countryClimateCache.get(cacheKey);
    if (!data.preview && cached && cached.expiresAt > Date.now()) {
      return { status: "success", data: cached.value };
    }
    const inflightKey = `${cacheKey}:${data.preview ? "preview" : "full"}`;
    const pending = countryClimateInflight.get(inflightKey);
    const task =
      pending ??
      (async () => {
        const periods = data.preview ? [FAST_PREVIEW_PERIOD] : CLIMATE_PERIODS;
        const aggregates = data.preview
          ? [await loadCountryPeriodAggregate(country.code, samplesToUse, FAST_PREVIEW_PERIOD)]
          : await loadCountryPeriods(country.code, samplesToUse, periods);
        const referencePeriod = data.preview
          ? `${FAST_PREVIEW_PERIOD.label} · Vorschau`
          : "1991–2020";
        const result = climateDataFromPeriods(aggregates, referencePeriod);
        result.spatialSampleCount = samplesToUse.length;
        if (!data.preview) {
          countryClimateCache.set(cacheKey, {
            expiresAt: Date.now() + CACHE_DURATION_MS,
            value: result,
          });
        }
        return result;
      })();
    if (!pending) countryClimateInflight.set(inflightKey, task);
    try {
      return { status: "success", data: await task };
    } catch (error) {
      return {
        status: "unavailable",
        message:
          error instanceof Error
            ? error.message
            : "Die Klimadaten für dieses Land sind vorübergehend nicht verfügbar.",
      };
    } finally {
      if (!pending) countryClimateInflight.delete(inflightKey);
    }
  });

function selectCountryPreviewSamples(
  samples: Array<[number, number, number]>,
): Array<[number, number, number]> {
  if (samples.length <= COUNTRY_PREVIEW_SAMPLE_COUNT) return samples;
  const sampleCount = Math.min(COUNTRY_PREVIEW_SAMPLE_COUNT, samples.length);
  const selected = new Map<number, number>();
  let cumulativeWeight = 0;
  let sampleIndex = 0;
  for (let targetIndex = 0; targetIndex < sampleCount; targetIndex += 1) {
    const target = (targetIndex + 0.5) / sampleCount;
    while (
      sampleIndex < samples.length - 1 &&
      cumulativeWeight + (samples[sampleIndex]?.[2] ?? 0) < target
    ) {
      cumulativeWeight += samples[sampleIndex]?.[2] ?? 0;
      sampleIndex += 1;
    }
    selected.set(sampleIndex, (selected.get(sampleIndex) ?? 0) + 1 / sampleCount);
  }
  return [...selected].map(([index, weight]) => {
    const sample = samples[index]!;
    return [sample[0], sample[1], weight];
  });
}

async function loadCountryPeriods(
  countryCode: string,
  samples: Array<[number, number, number]>,
  periods: ReadonlyArray<{ startDate: string; endDate: string; label: string }>,
): Promise<ClimatePeriodAggregate[]> {
  const aggregates: ClimatePeriodAggregate[] = [];
  for (let index = 0; index < periods.length; index += COUNTRY_PERIOD_CONCURRENCY) {
    const batch = periods.slice(index, index + COUNTRY_PERIOD_CONCURRENCY);
    aggregates.push(
      ...(await Promise.all(
        batch.map((period) => loadCountryPeriodAggregate(countryCode, samples, period)),
      )),
    );
  }
  return aggregates;
}

async function loadCountryPeriodAggregate(
  countryCode: string,
  samples: Array<[number, number, number]>,
  period: { startDate: string; endDate: string },
): Promise<ClimatePeriodAggregate> {
  const cacheKey = `country:${countryCode}:${samples.length}:${period.startDate}`;
  const cached = countryPeriodCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const pending = countryPeriodInflight.get(cacheKey);
  if (pending) return pending;

  const task = (async () => {
    const params = new URLSearchParams({
      latitude: samples.map(([latitude]) => String(latitude)).join(","),
      longitude: samples.map(([, longitude]) => String(longitude)).join(","),
      start_date: period.startDate,
      end_date: period.endDate,
      daily: "temperature_2m_mean,precipitation_sum",
      timezone: "UTC",
    });
    const response = await requestClimateResponse(params);
    if (!response.ok) {
      throw new Error(`Klimadaten konnten nicht geladen werden (${response.status}).`);
    }
    const payload = (await response.json()) as ClimateApiResponse | ClimateApiResponse[];
    const locations = Array.isArray(payload) ? payload : [payload];
    if (!locations.length || locations.length !== samples.length) {
      throw new Error("Die flächenweiten Klimadaten konnten nicht vollständig geladen werden.");
    }

    const yearsByMonth = MONTHS.map(() => new Set<number>());
    const buckets = MONTHS.map(() => ({
      temperatureSum: 0,
      temperatureCount: 0,
      precipitationSum: 0,
    }));
    locations.forEach((location, sampleIndex) => {
      const weight = samples[sampleIndex]?.[2] ?? 0;
      const dates = location.daily?.time ?? [];
      const temperatures = location.daily?.temperature_2m_mean ?? [];
      const precipitation = location.daily?.precipitation_sum ?? [];
      dates.forEach((date, index) => {
        const month = Number(date.slice(5, 7)) - 1;
        const year = Number(date.slice(0, 4));
        const bucket = buckets[month];
        const years = yearsByMonth[month];
        if (!bucket || !years) return;
        const temperature = temperatures[index];
        const rain = precipitation[index];
        if (typeof temperature === "number") {
          bucket.temperatureSum += temperature * weight;
          bucket.temperatureCount += weight;
        }
        if (typeof rain === "number") bucket.precipitationSum += rain * weight;
        years.add(year);
      });
    });

    const result: ClimatePeriodAggregate = {
      latitude: Number(
        (samples.reduce((sum, [latitude]) => sum + latitude, 0) / samples.length).toFixed(4),
      ),
      longitude: Number(
        (samples.reduce((sum, [, longitude]) => sum + longitude, 0) / samples.length).toFixed(4),
      ),
      elevation: null,
      timezone: "UTC",
      months: buckets.map((bucket, index) => ({
        ...bucket,
        years: yearsByMonth[index]?.size ?? 0,
      })),
    };
    countryPeriodCache.set(cacheKey, { expiresAt: Date.now() + CACHE_DURATION_MS, value: result });
    return result;
  })();

  countryPeriodInflight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    countryPeriodInflight.delete(cacheKey);
  }
}

async function loadClimateData(
  cacheKey: string,
  data: { latitude: number; longitude: number },
  stale: ClimateData | undefined,
): Promise<ClimateData> {
  try {
    const periodAggregates = await Promise.all(
      CLIMATE_PERIODS.map((period) =>
        loadClimatePeriodAggregate(data.latitude, data.longitude, period),
      ),
    );
    const result = climateDataFromPeriods(periodAggregates, "1991–2020");
    climateCache.set(cacheKey, { expiresAt: Date.now() + CACHE_DURATION_MS, value: result });
    return result;
  } catch (error) {
    try {
      return await loadNasaPowerClimateData(data.latitude, data.longitude);
    } catch {
      if (stale) return stale;
      throw error;
    }
  }
}

export const searchPlaces = createServerFn({ method: "GET" })
  .validator((input) => searchSchema.parse(input))
  .handler(async ({ data }): Promise<PlaceResult[]> => {
    const params = new URLSearchParams({
      name: data.query,
      count: "6",
      language: data.language,
      format: "json",
    });
    const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Die Ortssuche ist gerade nicht verfügbar.");
    const payload = (await response.json()) as {
      results?: Array<{
        id: number;
        name: string;
        country?: string;
        country_code?: string;
        feature_code?: string;
        admin1?: string;
        latitude: number;
        longitude: number;
        elevation?: number;
      }>;
    };
    return (payload.results ?? []).map((place) => ({
      id: place.id,
      name: place.name,
      country: place.country ?? "",
      countryCode: place.country_code?.toUpperCase(),
      admin1: place.admin1 ?? null,
      latitude: place.latitude,
      longitude: place.longitude,
      elevation: place.elevation ?? null,
      featureCode: place.feature_code,
    }));
  });

const mapCoordinateSchema = coordinatesSchema.extend({
  zoom: z.number().min(2).max(12).default(3),
  language: z.enum(["de", "en"]).default("de"),
});

function queuePhotonRequest(url: string): Promise<Response> {
  const request = reverseGeocodeQueue.then(async () => {
    const delay = Math.max(0, 1000 - (Date.now() - lastReverseGeocodeRequestAt));
    if (delay) await sleep(delay);
    lastReverseGeocodeRequestAt = Date.now();
    return fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "KlimascopeClimateAtlas/1.0 (city lookup on map click)",
      },
      signal: AbortSignal.timeout(4000),
    });
  });
  reverseGeocodeQueue = request.then(
    () => undefined,
    () => undefined,
  );
  return request;
}

function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDifference = radians(b.latitude - a.latitude);
  const longitudeDifference = radians(b.longitude - a.longitude);
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(radians(a.latitude)) *
      Math.cos(radians(b.latitude)) *
      Math.sin(longitudeDifference / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export const reverseGeocodeCity = createServerFn({ method: "GET" })
  .validator((input) => mapCoordinateSchema.parse(input))
  .handler(async ({ data }): Promise<MapPlaceResult | null> => {
    const cacheKey = `${data.latitude.toFixed(4)},${data.longitude.toFixed(4)},${Math.floor(data.zoom)},${data.language}`;
    const cached = mapPlaceCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.value;

    let result: MapPlaceResult | null = null;
    let cacheLookupResult = true;
    try {
      const reverseParams = new URLSearchParams({
        lat: String(data.latitude),
        lon: String(data.longitude),
        lang: data.language,
        limit: "1",
      });
      const lowZoom = data.zoom <= 5;
      const citySearchRadiusKm = data.zoom <= 3 ? 200 : data.zoom <= 4 ? 100 : 50;
      if (lowZoom) {
        reverseParams.set("radius", String(citySearchRadiusKm));
        reverseParams.set("layer", "city");
        reverseParams.set("osm_tag", "place:city");
      }

      type PhotonPlace = {
        city?: string;
        locality?: string;
        name?: string;
        country?: string;
        countrycode?: string;
      };
      type PhotonFeature = {
        properties?: PhotonPlace;
        geometry?: { coordinates?: [number, number] };
      };
      const reverseLookup = async (
        placeTag?: "place:city" | "place:town",
      ): Promise<PhotonFeature | null> => {
        if (placeTag) reverseParams.set("osm_tag", placeTag);
        else reverseParams.delete("osm_tag");
        const response = await queuePhotonRequest(
          `https://photon.komoot.io/reverse?${reverseParams}`,
        );
        if (!response.ok) throw new Error(`Photon city lookup failed (${response.status}).`);
        const payload = (await response.json()) as {
          features?: PhotonFeature[];
        };
        return payload.features?.[0] ?? null;
      };

      let feature = await reverseLookup(lowZoom ? "place:city" : undefined);
      if (!feature && lowZoom) feature = await reverseLookup("place:town");
      if (!feature && lowZoom) feature = await reverseLookup();
      const properties = feature?.properties;
      const name = properties?.city ?? properties?.locality ?? properties?.name;
      const countryCode = properties?.countrycode?.toUpperCase();
      const [featureLongitude, featureLatitude] = feature?.geometry?.coordinates ?? [];

      if (
        name &&
        countryCode &&
        lowZoom &&
        Number.isFinite(featureLatitude) &&
        Number.isFinite(featureLongitude)
      ) {
        result = {
          name,
          country: properties?.country ?? "",
          countryCode,
          latitude: featureLatitude!,
          longitude: featureLongitude!,
        };
      } else if (name && countryCode) {
        const searchParams = new URLSearchParams({
          name,
          count: "10",
          language: data.language,
          format: "json",
          countryCode,
        });
        const searchResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?${searchParams}`,
          {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(5000),
          },
        );
        if (searchResponse.ok) {
          const searchPayload = (await searchResponse.json()) as {
            results?: Array<{
              name: string;
              country?: string;
              country_code?: string;
              latitude: number;
              longitude: number;
            }>;
          };
          const candidates = (searchPayload.results ?? []).filter(
            (place) => place.country_code?.toUpperCase() === countryCode,
          );
          candidates.sort((a, b) => distanceKm(data, a) - distanceKm(data, b));
          const nearestCity = candidates[0];
          if (
            nearestCity &&
            distanceKm(data, nearestCity) <= (lowZoom ? citySearchRadiusKm : 100)
          ) {
            result = {
              name: nearestCity.name,
              country: nearestCity.country ?? "",
              countryCode: nearestCity.country_code?.toUpperCase() ?? countryCode,
              latitude: nearestCity.latitude,
              longitude: nearestCity.longitude,
            };
          }
        }
      }
    } catch {
      cacheLookupResult = false;
    }

    if (cacheLookupResult) {
      mapPlaceCache.set(cacheKey, {
        expiresAt: Date.now() + MAP_PLACE_CACHE_DURATION_MS,
        value: result,
      });
    }
    return result;
  });
