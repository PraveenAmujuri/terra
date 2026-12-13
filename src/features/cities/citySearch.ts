import type { GeocodingSuggestion } from './cityMetadata';
import { CURATED_CITIES, findCuratedMatch } from './cityRegistry';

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

export function getCuratedSuggestions(query: string): GeocodingSuggestion[] {
  const q = query.trim().toLowerCase();
  const list = CURATED_CITIES.filter((city) => {
    if (!q) return true;
    const altMatch = city.id === 'bengaluru' && 'bangalore'.includes(q);
    return (
      city.name.toLowerCase().includes(q) ||
      city.country.toLowerCase().includes(q) ||
      altMatch
    );
  });

  return list.map((city) => ({
    id: city.id,
    name: city.name,
    country: city.country,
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
    count: '8',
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
    return {
      id: String(item.id),
      name: item.name,
      country: item.country ?? item.country_code ?? 'Unknown',
      admin1: item.admin1,
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone ?? 'UTC',
      curatedCityId: matchedCurated?.id,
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

  return merged.slice(0, 8);
}
