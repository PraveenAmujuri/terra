import type { CurrentWeather, NormalizedWeatherData, WeatherCategory } from './weatherTypes';

export interface AtmospherePreviewPreset {
  id: string;
  label: string;
  category: WeatherCategory;
  isDay: boolean;
  weatherCode: number;
  conditionLabel: string;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  precipitationMm: number;
  cloudCoverPercent: number;
}

export const ATMOSPHERE_PREVIEW_PRESETS: AtmospherePreviewPreset[] = [
  {
    id: 'sunny',
    label: 'Sunny',
    category: 'clear',
    isDay: true,
    weatherCode: 0,
    conditionLabel: 'Clear Sky',
    temperatureC: 22,
    apparentTemperatureC: 23,
    humidityPercent: 46,
    windSpeedKmh: 11,
    precipitationMm: 0,
    cloudCoverPercent: 12,
  },
  {
    id: 'partly-cloudy',
    label: 'Cloudy',
    category: 'partly-cloudy',
    isDay: true,
    weatherCode: 2,
    conditionLabel: 'Partly Cloudy',
    temperatureC: 17,
    apparentTemperatureC: 16,
    humidityPercent: 60,
    windSpeedKmh: 16,
    precipitationMm: 0,
    cloudCoverPercent: 58,
  },
  {
    id: 'rain',
    label: 'Rain',
    category: 'rain',
    isDay: true,
    weatherCode: 63,
    conditionLabel: 'Moderate Rain',
    temperatureC: 13,
    apparentTemperatureC: 11,
    humidityPercent: 88,
    windSpeedKmh: 24,
    precipitationMm: 3.4,
    cloudCoverPercent: 94,
  },
  {
    id: 'thunderstorm',
    label: 'Storm',
    category: 'thunderstorm',
    isDay: true,
    weatherCode: 95,
    conditionLabel: 'Thunderstorm',
    temperatureC: 15,
    apparentTemperatureC: 13,
    humidityPercent: 93,
    windSpeedKmh: 42,
    precipitationMm: 11.2,
    cloudCoverPercent: 100,
  },
  {
    id: 'snow',
    label: 'Snow',
    category: 'snow',
    isDay: true,
    weatherCode: 73,
    conditionLabel: 'Moderate Snow',
    temperatureC: -2,
    apparentTemperatureC: -6,
    humidityPercent: 84,
    windSpeedKmh: 18,
    precipitationMm: 2.1,
    cloudCoverPercent: 90,
  },
  {
    id: 'fog',
    label: 'Fog',
    category: 'fog',
    isDay: true,
    weatherCode: 45,
    conditionLabel: 'Mist & Fog',
    temperatureC: 9,
    apparentTemperatureC: 8,
    humidityPercent: 96,
    windSpeedKmh: 7,
    precipitationMm: 0,
    cloudCoverPercent: 82,
  },
  {
    id: 'night',
    label: 'Night',
    category: 'clear',
    isDay: false,
    weatherCode: 0,
    conditionLabel: 'Clear Night',
    temperatureC: 11,
    apparentTemperatureC: 10,
    humidityPercent: 68,
    windSpeedKmh: 10,
    precipitationMm: 0,
    cloudCoverPercent: 10,
  },
  {
    id: 'night-storm',
    label: 'Night Storm',
    category: 'thunderstorm',
    isDay: false,
    weatherCode: 95,
    conditionLabel: 'Night Thunderstorm',
    temperatureC: 12,
    apparentTemperatureC: 9,
    humidityPercent: 95,
    windSpeedKmh: 46,
    precipitationMm: 12.8,
    cloudCoverPercent: 100,
  },
];

export function applyPreviewPreset(
  baseWeather: NormalizedWeatherData | null,
  preset: AtmospherePreviewPreset,
  timezone: string
): NormalizedWeatherData {
  const current: CurrentWeather = {
    temperatureC: preset.temperatureC,
    apparentTemperatureC: preset.apparentTemperatureC,
    humidityPercent: preset.humidityPercent,
    windSpeedKmh: preset.windSpeedKmh,
    windDirectionDeg: 235,
    windCompass: 'SW',
    precipitationMm: preset.precipitationMm,
    cloudCoverPercent: preset.cloudCoverPercent,
    weatherCode: preset.weatherCode,
    conditionLabel: preset.conditionLabel,
    category: preset.category,
    isDay: preset.isDay,
    observedAtIso: new Date().toISOString(),
  };

  return {
    timezone: baseWeather?.timezone ?? timezone,
    utcOffsetSeconds: baseWeather?.utcOffsetSeconds ?? 0,
    current,
    hourly: baseWeather?.hourly ?? [],
    daily: baseWeather?.daily ?? [],
    fetchedAtMs: Date.now(),
    source: 'preview',
    previewPresetId: preset.id,
  };
}
