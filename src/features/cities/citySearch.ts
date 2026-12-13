import type { CityProfile, GeocodingSuggestion } from './cityMetadata';
import {
  buildCityFromCurrentLocation,
  CURATED_CITIES,
  findCuratedMatch,
} from './cityRegistry';
import { getRegionalAsset, resolveRegionalCategory } from './regionalFallback';

interface OpenMeteoGeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

interface OpenMeteoGeoResponse {
  results?: OpenMeteoGeoResult[];
}

interface ReverseGeoResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
}

const SEARCH_SYNONYMS: Record<string, string[]> = {
  bengaluru: ['bangalore'],
  visakhapatnam: ['vizag', 'vishakhapatnam'],
  mumbai: ['bombay'],
  delhi: ['new delhi'],
};

export function getCuratedSuggestions(query: string): GeocodingSuggestion[] {
  const q = query.trim().toLowerCase();
  const list = CURATED_CITIES.filter((city) => {
    if (!q) return true;
    const aliases = SEARCH_SYNONYMS[city.id] ?? [];
    return (
      city.name.toLowerCase().includes(q) ||
      city.country.toLowerCase().includes(q) ||
      (city.region?.toLowerCase().includes(q) ?? false) ||
      aliases.some((alias) => alias.includes(q))
    );
  });

  return list.map((city) => ({
    id: city.id,
    name: city.name,
    country: city.country,
    countryCode: city.countryCode,
    admin1: city.region,
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone,
    curatedCityId: city.id,
  }));
}

export async function searchCities(
  query: string,
  signal?: AbortSignal
): Promise<GeocodingSuggestion[]> {
  const trimmed = query.trim();
  const curatedMatches = getCuratedSuggestions(trimmed);

  if (trimmed.length < 2) {
    return curatedMatches;
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: '10',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Geocoding search failed (${response.status})`);
  }

  const data = (await response.json()) as OpenMeteoGeoResponse;
  const apiResults = (data.results ?? []).map((item): GeocodingSuggestion => {
    const matchedCurated = findCuratedMatch(item.name, item.country);
    const regionalCategory = matchedCurated
      ? undefined
      : resolveRegionalCategory({
          name: item.name,
          country: item.country,
          countryCode: item.country_code,
          region: item.admin1,
          latitude: item.latitude,
          longitude: item.longitude,
        });
    const regionalAsset = regionalCategory ? getRegionalAsset(regionalCategory) : undefined;

    return {
      id: String(item.id),
      name: item.name,
      country: item.country ?? item.country_code ?? 'Unknown',
      countryCode: item.country_code,
      admin1: item.admin1,
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone ?? 'UTC',
      curatedCityId: matchedCurated?.id,
      regionalCategory,
      regionalLabel: regionalAsset?.shortLabel,
    };
  });

  // Merge curated matches first without duplicates
  const seenKeys = new Set<string>();
  const merged: GeocodingSuggestion[] = [];

  for (const item of [...curatedMatches, ...apiResults]) {
    const key = item.curatedCityId
      ? `curated:${item.curatedCityId}`
      : `${item.name.toLowerCase()}|${item.country.toLowerCase()}|${Math.round(item.latitude * 10)}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      merged.push(item);
    }
  }

  return merged.slice(0, 10);
}

export type GeolocationPermissionState = 'granted' | 'denied' | 'prompt';

/**
 * Checks the browser's current geolocation permission state without triggering a prompt.
 * Falls back to 'prompt' if the Permissions API is unavailable.
 */
export async function getGeolocationPermissionState(): Promise<GeolocationPermissionState> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return 'denied';
  }
  if (!navigator.permissions?.query) {
    return 'prompt';
  }
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' });
    if (status.state === 'granted' || status.state === 'denied') {
      return status.state;
    }
    return 'prompt';
  } catch {
    return 'prompt';
  }
}

let initialAutoGeoPromise: Promise<CityProfile> | null = null;

/**
 * Triggers browser geolocation at most once per page session for initial launch,
 * preventing duplicate prompts under React StrictMode remounts or re-renders.
 */
export function resolveInitialBrowserLocationOnce(): Promise<CityProfile> {
  if (!initialAutoGeoPromise) {
    initialAutoGeoPromise = resolveBrowserCurrentLocation();
  }
  return initialAutoGeoPromise;
}

/**
 * Requests browser geolocation and resolves the coordinates into a CityProfile.
 * Uses free client-side reverse geocoding with graceful fallback if unavailable.
 */
export async function resolveBrowserCurrentLocation(): Promise<CityProfile> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported in this browser.');
  }

  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 8_000,
      maximumAge: 5 * 60 * 1000,
    });
  }).catch((err: GeolocationPositionError) => {
    if (err.code === 1) {
      throw new Error('Location access is needed to show weather for your current location.');
    }
    if (err.code === 2) {
      throw new Error('Unable to determine your current position right now.');
    }
    if (err.code === 3) {
      throw new Error('Location request timed out. Please try again.');
    }
    throw new Error('Could not read your current location.');
  });

  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;

  let name = 'Current Location';
  let region: string | undefined;
  let country = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
  let countryCode: string | undefined;

  const revController = new AbortController();
  const revTimer = window.setTimeout(() => revController.abort(), 3_500);
  try {
    const revUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude.toFixed(
      4
    )}&longitude=${longitude.toFixed(4)}&localityLanguage=en`;
    const revRes = await fetch(revUrl, { signal: revController.signal });
    if (revRes.ok) {
      const revData = (await revRes.json()) as ReverseGeoResponse;
      const resolvedCity = revData.city || revData.locality || revData.principalSubdivision;
      if (resolvedCity) name = resolvedCity;
      if (revData.principalSubdivision && revData.principalSubdivision !== name) {
        region = revData.principalSubdivision;
      }
      if (revData.countryName) country = revData.countryName;
      if (revData.countryCode) countryCode = revData.countryCode;
    }
  } catch {
    // Graceful fallback: keep coordinates + browser timezone if reverse-geocode is blocked or slow
  } finally {
    window.clearTimeout(revTimer);
  }

  return buildCityFromCurrentLocation({
    name,
    country,
    countryCode,
    region,
    latitude,
    longitude,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  });
}
