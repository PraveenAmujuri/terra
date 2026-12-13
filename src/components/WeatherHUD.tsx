import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { CityProfile } from '../features/cities/cityMetadata';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';
import { formatTemperature } from '../features/weather/weatherNormalizer';
import type { NormalizedWeatherData, TemperatureUnit } from '../features/weather/weatherTypes';
import { WeatherIcon } from './WeatherIcon';

interface WeatherHUDProps {
  city: CityProfile;
  weather: NormalizedWeatherData | null;
  env: EnvironmentProfile;
  unit: TemperatureUnit;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

function formatLocalDateTime(timezone: string, now: Date): { dateStr: string; timeStr: string } {
  try {
    const dateStr = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: timezone,
    }).format(now);
    const timeStr = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone,
    }).format(now);
    return { dateStr, timeStr };
  } catch {
    return {
      dateStr: now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      timeStr: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    };
  }
}

export function WeatherHUD({
  city,
  weather,
  env,
  unit,
  isLoading,
  error,
  onRetry,
}: WeatherHUDProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 20_000);
    return () => window.clearInterval(interval);
  }, []);

  const timezone = weather?.timezone || city.timezone;
  const { dateStr, timeStr } = formatLocalDateTime(timezone, now);
  const isLightInk = env.inkTone === 'light';
  const current = weather?.current;
  const todayForecast = weather?.daily[0];

  return (
    <section
      aria-label={`Current weather in ${city.name}`}
      className={`flex flex-col justify-between transition-colors duration-700 ${
        isLightInk ? 'text-white' : 'text-slate-900'
      }`}
    >
      <div>
        {/* Editorial atlas kicker — clean unboxed metadata */}
        <p className="text-xs font-medium tracking-wide opacity-70">
          Living Weather Atlas
          <span aria-hidden="true"> · </span>
          {weather?.source === 'preview' ? 'Simulated Atmosphere Preview' : 'Open-Meteo Live'}
        </p>

        {/* Primary City Display Headline */}
        <h1
          className="font-display mt-2 font-semibold tracking-tight text-balance"
          style={{
            fontSize: 'clamp(2.4rem, 4.4vw, 4rem)',
            lineHeight: 1.04,
          }}
        >
          {city.name}
        </h1>

        {/* Clean unboxed location & local clock metadata */}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm opacity-80">
          <span>{city.region ? `${city.region}, ${city.country}` : city.country}</span>
          <span aria-hidden="true">·</span>
          <span>{dateStr}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{timeStr}</span>
        </div>

        {/* Honest regional fallback disclosure for searched non-curated cities */}
        {city.isGenericFallback && (
          <p className="mt-2 text-xs opacity-70">
            Showing regional miniature view paired with live weather for {city.name}.
          </p>
        )}
      </div>

      {/* Main Temperature & Condition Readout */}
      <div className="mt-6 lg:mt-10">
        {error && !current ? (
          <div
            className="rounded-xl border p-4 backdrop-blur-md"
            style={{
              backgroundColor: env.surfaceBg,
              borderColor: env.surfaceBorder,
            }}
          >
            <p className="text-sm font-medium">Live weather temporarily unavailable</p>
            <p className="mt-1 text-xs opacity-75">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className={`mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isLightInk
                  ? 'border-white/25 hover:bg-white/12'
                  : 'border-slate-900/20 hover:bg-slate-900/8'
              }`}
            >
              <RefreshCw size={13} />
              Retry Open-Meteo
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-end gap-4">
              <div
                className="font-display font-normal tracking-tighter tabular-nums"
                style={{
                  fontSize: 'clamp(3.75rem, 6.2vw, 5.5rem)',
                  lineHeight: 0.92,
                }}
              >
                {current ? `${formatTemperature(current.temperatureC, unit)}°` : '—'}
              </div>

              <div className="pb-1.5">
                <div className="flex items-center gap-2 text-base font-semibold">
                  {current && (
                    <WeatherIcon category={current.category} isDay={current.isDay} size={20} />
                  )}
                  <span>{current ? current.conditionLabel : isLoading ? 'Loading…' : '—'}</span>
                </div>

                {todayForecast && (
                  <div className="mt-1 text-xs opacity-75 font-mono-tabular">
                    H {formatTemperature(todayForecast.tempMaxC, unit)}°
                    <span aria-hidden="true"> · </span>
                    L {formatTemperature(todayForecast.tempMinC, unit)}°
                  </div>
                )}
              </div>
            </div>

            {/* Clean hairline atmospheric metrics row (unboxed, zero nested cards) */}
            {current && (
              <dl
                className={`mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5 sm:grid-cols-4 lg:grid-cols-2 ${
                  isLightInk ? 'border-white/16' : 'border-slate-900/12'
                }`}
              >
                <div>
                  <dt className="text-xs opacity-65">Feels like</dt>
                  <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                    {formatTemperature(current.apparentTemperatureC, unit)}°{unit}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs opacity-65">Humidity</dt>
                  <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                    {current.humidityPercent}%
                  </dd>
                </div>
                <div>
                  <dt className="text-xs opacity-65">Wind</dt>
                  <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                    {current.windSpeedKmh} km/h {current.windCompass}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs opacity-65">Precipitation</dt>
                  <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                    {current.precipitationMm} mm
                  </dd>
                </div>
              </dl>
            )}
          </>
        )}
      </div>
    </section>
  );
}
