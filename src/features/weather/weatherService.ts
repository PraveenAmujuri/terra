import type { NormalizedWeatherData } from './weatherTypes';
import {
  normalizeOpenMeteoResponse,
  type OpenMeteoForecastPayload,
} from './weatherNormalizer';

const weatherCache = new Map<string, { data: NormalizedWeatherData; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function fetchCityWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
  forceRefresh = false
): Promise<NormalizedWeatherData> {
  const cacheKey = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  const cached = weatherCache.get(cacheKey);
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    current: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'wind_speed_10m',
      'wind_direction_10m',
      'is_day',
    ].join(','),
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'precipitation',
      'precipitation_probability',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Open-Meteo returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as OpenMeteoForecastPayload;
  if (!payload.current || !payload.hourly || !payload.daily) {
    throw new Error('Incomplete weather payload received from Open-Meteo');
  }

  const normalized = normalizeOpenMeteoResponse(payload);
  weatherCache.set(cacheKey, {
    data: normalized,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
  return normalized;
}
