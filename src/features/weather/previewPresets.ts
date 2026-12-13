import type { CurrentWeather, WeatherCategory } from './weatherTypes';

export interface AtmospherePreviewPreset {
  id: string;
  label: string;
  category: WeatherCategory;
  isDay: boolean;
  windSpeedKmh: number;
}

/**
 * Visual-only atmosphere presets.
 * Selecting a preset alters ONLY the environmental rendering (sky, clouds, rain,
 * snow, lightning, fog, lighting) and NEVER overwrites real Open-Meteo readings.
 */
export const ATMOSPHERE_PREVIEW_PRESETS: AtmospherePreviewPreset[] = [
  { id: 'sunny', label: 'Sunny', category: 'clear', isDay: true, windSpeedKmh: 11 },
  { id: 'partly-cloudy', label: 'Cloudy', category: 'partly-cloudy', isDay: true, windSpeedKmh: 16 },
  { id: 'rain', label: 'Rain', category: 'rain', isDay: true, windSpeedKmh: 24 },
  { id: 'thunderstorm', label: 'Storm', category: 'thunderstorm', isDay: true, windSpeedKmh: 42 },
  { id: 'snow', label: 'Snow', category: 'snow', isDay: true, windSpeedKmh: 18 },
  { id: 'fog', label: 'Fog', category: 'fog', isDay: true, windSpeedKmh: 7 },
  { id: 'night', label: 'Night', category: 'clear', isDay: false, windSpeedKmh: 10 },
  { id: 'night-storm', label: 'Night Storm', category: 'thunderstorm', isDay: false, windSpeedKmh: 46 },
];

/**
 * Builds a synthetic CurrentWeather input strictly for mapWeatherToEnvironment()
 * when rendering a visual-only atmosphere preview. Actual displayed weather values
 * remain bound to live Open-Meteo data.
 */
export function buildPreviewVisualInput(preset: AtmospherePreviewPreset): CurrentWeather {
  return {
    temperatureC: 16,
    apparentTemperatureC: 16,
    humidityPercent: 60,
    windSpeedKmh: preset.windSpeedKmh,
    windDirectionDeg: 235,
    windCompass: 'SW',
    precipitationMm: preset.category === 'thunderstorm' ? 10 : preset.category === 'rain' ? 3 : 0,
    cloudCoverPercent: preset.category === 'clear' ? 10 : 85,
    weatherCode: 0,
    conditionLabel: preset.label,
    category: preset.category,
    isDay: preset.isDay,
    observedAtIso: '',
  };
}
