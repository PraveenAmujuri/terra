import type { CityProfile, SavedCityEntry } from './cityMetadata';

const FAVOURITES_KEY = 'terra-favourite-cities-v1';
const RECENT_KEY = 'terra-recent-cities-v1';
const MAX_RECENT = 6;

function safeReadList(key: string): SavedCityEntry[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedCityEntry =>
        Boolean(item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.latitude === 'number')
    );
  } catch {
    return [];
  }
}

function safeWriteList(key: string, items: SavedCityEntry[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

export function cityProfileToSavedEntry(city: CityProfile): SavedCityEntry {
  return {
    id: city.id,
    name: city.name,
    country: city.country,
    countryCode: city.countryCode,
    region: city.region,
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone,
    curatedCityId: city.isCurated ? city.id : undefined,
    savedAtMs: Date.now(),
  };
}

export function loadFavouriteCities(): SavedCityEntry[] {
  return safeReadList(FAVOURITES_KEY);
}

export function toggleFavouriteCity(
  city: CityProfile,
  currentList: SavedCityEntry[]
): SavedCityEntry[] {
  const exists = currentList.some((item) => item.id === city.id);
  const next = exists
    ? currentList.filter((item) => item.id !== city.id)
    : [cityProfileToSavedEntry(city), ...currentList];
  safeWriteList(FAVOURITES_KEY, next);
  return next;
}

export function loadRecentCities(): SavedCityEntry[] {
  return safeReadList(RECENT_KEY);
}

export function recordRecentCity(
  city: CityProfile,
  currentList: SavedCityEntry[]
): SavedCityEntry[] {
  const entry = cityProfileToSavedEntry(city);
  const filtered = currentList.filter((item) => item.id !== city.id);
  const next = [entry, ...filtered].slice(0, MAX_RECENT);
  safeWriteList(RECENT_KEY, next);
  return next;
}
