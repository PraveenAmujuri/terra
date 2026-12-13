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
  dateLabel: string;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  windCompass: string;
  precipitationMm: number;
  precipitationProbability: number;
  weatherCode: number;
  conditionLabel: string;
  category: WeatherCategory;
  isDay: boolean;
}

export interface DailyForecastItem {
  dateIso: string;
  dayLabel: string;
  fullDateLabel: string;
  tempMinC: number;
  tempMaxC: number;
  apparentTempMinC: number;
  apparentTempMaxC: number;
  precipitationSumMm: number;
  precipitationProbabilityMax: number;
  windSpeedMaxKmh: number;
  weatherCode: number;
  category: WeatherCategory;
  conditionLabel: string;
}

export interface NormalizedWeatherData {
  timezone: string;
  timezoneAbbreviation?: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  fetchedAtMs: number;
  source: 'open-meteo';
}

export type SelectedForecastPeriod =
  | { kind: 'hourly'; item: HourlyForecastItem }
  | { kind: 'daily'; item: DailyForecastItem }
  | null;

export type TemperatureUnit = 'C' | 'F';
