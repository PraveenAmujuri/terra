export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'overcast'
  | 'fog'
  | 'rain'
  | 'heavy-rain'
  | 'thunderstorm'
  | 'snow';

export interface CurrentWeather {
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  windCompass: string;
  precipitationMm: number;
  cloudCoverPercent: number;
  weatherCode: number;
  conditionLabel: string;
  category: WeatherCategory;
  isDay: boolean;
  observedAtIso: string;
}

export interface HourlyForecastItem {
  timeIso: string;
  hourLabel: string;
  temperatureC: number;
  precipitationProbability: number;
  weatherCode: number;
  category: WeatherCategory;
  isDay: boolean;
}

export interface DailyForecastItem {
  dateIso: string;
  dayLabel: string;
  tempMinC: number;
  tempMaxC: number;
  precipitationProbabilityMax: number;
  weatherCode: number;
  category: WeatherCategory;
  conditionLabel: string;
}

export interface NormalizedWeatherData {
  timezone: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  fetchedAtMs: number;
  source: 'open-meteo' | 'preview';
  previewPresetId?: string;
}

export type TemperatureUnit = 'C' | 'F';
