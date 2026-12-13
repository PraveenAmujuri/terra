import type {
  CurrentWeather,
  DailyForecastItem,
  HourlyForecastItem,
  NormalizedWeatherData,
  WeatherCategory,
} from './weatherTypes';

export interface OpenMeteoForecastPayload {
  timezone: string;
  timezone_abbreviation?: string;
  utc_offset_seconds: number;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature?: number[];
    relative_humidity_2m?: number[];
    precipitation?: number[];
    precipitation_probability?: number[];
    weather_code: number[];
    wind_speed_10m?: number[];
    wind_direction_10m?: number[];
    is_day?: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max?: number[];
    apparent_temperature_min?: number[];
    precipitation_sum?: number[];
    precipitation_probability_max?: number[];
    wind_speed_10m_max?: number[];
  };
}

export function mapWmoCode(code: number): { category: WeatherCategory; label: string } {
  switch (code) {
    case 0:
      return { category: 'clear', label: 'Clear Sky' };
    case 1:
      return { category: 'clear', label: 'Mainly Clear' };
    case 2:
      return { category: 'partly-cloudy', label: 'Partly Cloudy' };
    case 3:
      return { category: 'overcast', label: 'Overcast' };
    case 45:
      return { category: 'fog', label: 'Mist & Fog' };
    case 48:
      return { category: 'fog', label: 'Rime Fog' };
    case 51:
      return { category: 'rain', label: 'Light Drizzle' };
    case 53:
      return { category: 'rain', label: 'Moderate Drizzle' };
    case 55:
      return { category: 'heavy-rain', label: 'Dense Drizzle' };
    case 56:
    case 57:
      return { category: 'rain', label: 'Freezing Drizzle' };
    case 61:
      return { category: 'rain', label: 'Light Rain' };
    case 63:
      return { category: 'rain', label: 'Moderate Rain' };
    case 65:
      return { category: 'heavy-rain', label: 'Heavy Rain' };
    case 66:
    case 67:
      return { category: 'heavy-rain', label: 'Freezing Rain' };
    case 71:
      return { category: 'snow', label: 'Light Snow' };
    case 73:
      return { category: 'snow', label: 'Moderate Snow' };
    case 75:
      return { category: 'snow', label: 'Heavy Snow' };
    case 77:
      return { category: 'snow', label: 'Snow Grains' };
    case 80:
      return { category: 'rain', label: 'Rain Showers' };
    case 81:
      return { category: 'rain', label: 'Moderate Showers' };
    case 82:
      return { category: 'heavy-rain', label: 'Violent Showers' };
    case 85:
    case 86:
      return { category: 'snow', label: 'Snow Showers' };
    case 95:
      return { category: 'thunderstorm', label: 'Thunderstorm' };
    case 96:
    case 99:
      return { category: 'thunderstorm', label: 'Thunderstorm & Hail' };
    default:
      return { category: 'partly-cloudy', label: 'Variable Skies' };
  }
}

export function degreesToCompass(deg: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return directions[index];
}

function formatHourLabel(isoTime: string): string {
  const match = isoTime.match(/T(\d{2}):(\d{2})/);
  if (!match) return isoTime;
  const hour24 = Number(match[1]);
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12} ${suffix}`;
}

function formatShortDate(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate);
}

function formatDayLabel(dateIso: string, index: number): string {
  if (index === 0) return 'Today';
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(utcDate);
}

export function normalizeOpenMeteoResponse(
  payload: OpenMeteoForecastPayload
): NormalizedWeatherData {
  const { current: rawCurrent, hourly: rawHourly, daily: rawDaily } = payload;
  const currentMeta = mapWmoCode(rawCurrent.weather_code);

  let category = currentMeta.category;
  if (category === 'rain' && rawCurrent.precipitation >= 4.5) {
    category = 'heavy-rain';
  }

  const current: CurrentWeather = {
    temperatureC: rawCurrent.temperature_2m,
    apparentTemperatureC: rawCurrent.apparent_temperature,
    humidityPercent: Math.round(rawCurrent.relative_humidity_2m),
    windSpeedKmh: Math.round(rawCurrent.wind_speed_10m),
    windDirectionDeg: Math.round(rawCurrent.wind_direction_10m),
    windCompass: degreesToCompass(rawCurrent.wind_direction_10m),
    precipitationMm: Number((rawCurrent.precipitation ?? 0).toFixed(1)),
    cloudCoverPercent: Math.round(rawCurrent.cloud_cover),
    weatherCode: rawCurrent.weather_code,
    conditionLabel: currentMeta.label,
    category,
    isDay: rawCurrent.is_day === 1,
    observedAtIso: rawCurrent.time,
  };

  // Align hourly forecast strictly to the next upcoming hours from the city's local current hour
  const currentHourPrefix = rawCurrent.time.slice(0, 13);
  let startIndex = rawHourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIndex < 0) startIndex = 0;

  const hourly: HourlyForecastItem[] = [];
  for (let i = startIndex; i < Math.min(startIndex + 12, rawHourly.time.length); i++) {
    const code = rawHourly.weather_code[i] ?? 0;
    const mapped = mapWmoCode(code);
    const precipMm = Number((rawHourly.precipitation?.[i] ?? 0).toFixed(1));
    let hourCategory = mapped.category;
    if (hourCategory === 'rain' && precipMm >= 4.5) {
      hourCategory = 'heavy-rain';
    }
    const windDeg = Math.round(rawHourly.wind_direction_10m?.[i] ?? rawCurrent.wind_direction_10m);
    const temp = rawHourly.temperature_2m[i];

    hourly.push({
      timeIso: rawHourly.time[i],
      hourLabel: formatHourLabel(rawHourly.time[i]),
      dateLabel: formatShortDate(rawHourly.time[i].slice(0, 10)),
      temperatureC: temp,
      apparentTemperatureC: rawHourly.apparent_temperature?.[i] ?? temp,
      humidityPercent: Math.round(rawHourly.relative_humidity_2m?.[i] ?? rawCurrent.relative_humidity_2m),
      windSpeedKmh: Math.round(rawHourly.wind_speed_10m?.[i] ?? rawCurrent.wind_speed_10m),
      windDirectionDeg: windDeg,
      windCompass: degreesToCompass(windDeg),
      precipitationMm: precipMm,
      precipitationProbability: Math.round(rawHourly.precipitation_probability?.[i] ?? 0),
      weatherCode: code,
      conditionLabel: mapped.label,
      category: hourCategory,
      isDay: rawHourly.is_day ? rawHourly.is_day[i] === 1 : true,
    });
  }

  const daily: DailyForecastItem[] = rawDaily.time.slice(0, 7).map((dateIso, idx) => {
    const code = rawDaily.weather_code[idx] ?? 0;
    const mapped = mapWmoCode(code);
    const minC = rawDaily.temperature_2m_min[idx];
    const maxC = rawDaily.temperature_2m_max[idx];
    return {
      dateIso,
      dayLabel: formatDayLabel(dateIso, idx),
      fullDateLabel: formatShortDate(dateIso),
      tempMinC: minC,
      tempMaxC: maxC,
      apparentTempMinC: rawDaily.apparent_temperature_min?.[idx] ?? minC,
      apparentTempMaxC: rawDaily.apparent_temperature_max?.[idx] ?? maxC,
      precipitationSumMm: Number((rawDaily.precipitation_sum?.[idx] ?? 0).toFixed(1)),
      precipitationProbabilityMax: Math.round(rawDaily.precipitation_probability_max?.[idx] ?? 0),
      windSpeedMaxKmh: Math.round(rawDaily.wind_speed_10m_max?.[idx] ?? 0),
      weatherCode: code,
      category: mapped.category,
      conditionLabel: mapped.label,
    };
  });

  return {
    timezone: payload.timezone || 'UTC',
    timezoneAbbreviation: payload.timezone_abbreviation,
    utcOffsetSeconds: payload.utc_offset_seconds ?? 0,
    current,
    hourly,
    daily,
    fetchedAtMs: Date.now(),
    source: 'open-meteo',
  };
}

export function formatTemperature(tempC: number, unit: 'C' | 'F'): number {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}
