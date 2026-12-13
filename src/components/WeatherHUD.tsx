import { useEffect, useState } from 'react';
import { RefreshCw, Star } from 'lucide-react';
import type { CityProfile } from '../features/cities/cityMetadata';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';
import type { AtmospherePreviewPreset } from '../features/weather/previewPresets';
import { formatTemperature } from '../features/weather/weatherNormalizer';
import type {
  NormalizedWeatherData,
  SelectedForecastPeriod,
  TemperatureUnit,
} from '../features/weather/weatherTypes';
import { WeatherIcon } from './WeatherIcon';

interface WeatherHUDProps {
  city: CityProfile;
  weather: NormalizedWeatherData | null;
  env: EnvironmentProfile;
  unit: TemperatureUnit;
  isLoading: boolean;
  error: string | null;
  isFavourite: boolean;
  selectedForecast: SelectedForecastPeriod;
  activePreview: AtmospherePreviewPreset | null;
  onToggleFavourite: () => void;
  onClearForecastSelection: () => void;
  onClearPreview: () => void;
  onRetry: () => void;
}

function formatLocalDateTime(
  timezone: string,
  now: Date
): { dateStr: string; timeStr: string; tzShort: string } {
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
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZoneName: 'short',
      timeZone: timezone,
    }).formatToParts(now);
    const tzShort = parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
    return { dateStr, timeStr, tzShort };
  } catch {
    return {
      dateStr: now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      timeStr: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      tzShort: '',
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
  isFavourite,
  selectedForecast,
  activePreview,
  onToggleFavourite,
  onClearForecastSelection,
  onClearPreview,
  onRetry,
}: WeatherHUDProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 20_000);
    return () => window.clearInterval(interval);
  }, []);

  const timezone = weather?.timezone || city.timezone;
  const { dateStr, timeStr, tzShort } = formatLocalDateTime(timezone, now);
  const isLightInk = env.inkTone === 'light';
  const current = weather?.current;
  const todayForecast = weather?.daily[0];

  // Determine whether we are displaying live observation vs selected forecast period
  const isHourlySelected = selectedForecast?.kind === 'hourly';
  const isDailySelected = selectedForecast?.kind === 'daily';

  const displayTempPrimary = isHourlySelected
    ? `${formatTemperature(selectedForecast.item.temperatureC, unit)}°`
    : isDailySelected
      ? `${formatTemperature(selectedForecast.item.tempMaxC, unit)}°`
      : current
        ? `${formatTemperature(current.temperatureC, unit)}°`
        : '—';

  const displayCondition = isHourlySelected
    ? selectedForecast.item.conditionLabel
    : isDailySelected
      ? selectedForecast.item.conditionLabel
      : current
        ? current.conditionLabel
        : isLoading
          ? 'Loading…'
          : '—';

  const displayCategory = isHourlySelected
    ? selectedForecast.item.category
    : isDailySelected
      ? selectedForecast.item.category
      : current?.category;

  const displayIsDay = isHourlySelected
    ? selectedForecast.item.isDay
    : isDailySelected
      ? true
      : current?.isDay ?? true;

  return (
    <section
      aria-label={`Weather details for ${city.name}`}
      className={`flex flex-col justify-between bg-transparent transition-colors duration-700 ${
        isLightInk ? 'text-white' : 'text-slate-900'
      }`}
      style={{
        textShadow: isLightInk
          ? '0 2px 18px rgba(6, 12, 26, 0.36)'
          : '0 1px 16px rgba(255, 255, 255, 0.35)',
      }}
    >
      <div className="min-w-0 max-w-full lg:pr-1">
        {/* Editorial atlas kicker — cleanly distinguishes Live Observation vs Forecast Period */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-wide opacity-75">
          <span>Living Weather Atlas</span>
          <span aria-hidden="true">·</span>
          {isHourlySelected ? (
            <>
              <span>
                Hourly Forecast ({selectedForecast.item.hourLabel}, {selectedForecast.item.dateLabel})
              </span>
              <button
                type="button"
                onClick={onClearForecastSelection}
                className="underline underline-offset-4 opacity-90 hover:opacity-100"
              >
                Back to live
              </button>
            </>
          ) : isDailySelected ? (
            <>
              <span>Daily Forecast ({selectedForecast.item.fullDateLabel})</span>
              <button
                type="button"
                onClick={onClearForecastSelection}
                className="underline underline-offset-4 opacity-90 hover:opacity-100"
              >
                Back to live
              </button>
            </>
          ) : (
            <span>Live Observation · Open-Meteo</span>
          )}
        </div>

        {/* Primary City Display Headline + subtle Favourite toggle */}
        <div className="mt-2 flex items-start gap-2.5">
          <h1
            className="font-display font-semibold tracking-tight text-balance"
            style={{
              fontSize: 'clamp(2.4rem, 4.4vw, 4rem)',
              lineHeight: 1.04,
            }}
          >
            {city.name}
          </h1>
          <button
            type="button"
            onClick={onToggleFavourite}
            aria-pressed={isFavourite}
            aria-label={
              isFavourite
                ? `Remove ${city.name} from favourite cities`
                : `Save ${city.name} to favourite cities`
            }
            className="mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md opacity-60 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Star
              size={18}
              strokeWidth={1.75}
              fill={isFavourite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Clean unboxed location & local clock metadata */}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm opacity-80">
          {city.isCurrentLocation && (
            <>
              <span>Current Location</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{city.region ? `${city.region}, ${city.country}` : city.country}</span>
          <span aria-hidden="true">·</span>
          <span>{dateStr}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            {timeStr}
            {tzShort ? ` ${tzShort}` : ''}
          </span>
        </div>

        {/* Honest regional artwork disclosure — location stays the searched city */}
        {city.artworkKind === 'regional-fallback' && (
          <p className="mt-2 text-xs opacity-70">
            {city.artwork.regionalLabel ?? 'Regional miniature view'} · Live weather for {city.name}
          </p>
        )}

        {/* Explicit visual-only atmosphere preview disclosure — real data stays untouched */}
        {activePreview && (
          <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs opacity-85">
            <span>
              Atmosphere preview: {activePreview.label} (visual only · weather readings unchanged)
            </span>
            <button
              type="button"
              onClick={onClearPreview}
              className="underline underline-offset-4 hover:opacity-100"
            >
              Use live sky
            </button>
          </div>
        )}
      </div>

      {/* Main Temperature & Condition Readout */}
      <div className="mt-6 lg:mt-10">
        {error && !current ? (
          <div
            className="p-4"
            style={{
              background: env.surfaceBg,
              backdropFilter: 'blur(24px) saturate(140%)',
              WebkitBackdropFilter: 'blur(24px) saturate(140%)',
              border: `1px solid ${env.surfaceBorder}`,
              borderRadius: '18px',
              boxShadow: env.surfaceShadow,
              textShadow: 'none',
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
            <div className="flex min-w-0 flex-wrap items-end gap-x-3.5 gap-y-1 lg:pr-1">
              <div
                className="font-display font-normal tracking-tighter tabular-nums"
                style={{
                  fontSize: 'clamp(3.75rem, 6.2vw, 5.5rem)',
                  lineHeight: 0.92,
                }}
              >
                {displayTempPrimary}
              </div>

              <div className="pb-1.5">
                <div className="flex items-center gap-2 text-base font-semibold">
                  {displayCategory && (
                    <WeatherIcon category={displayCategory} isDay={displayIsDay} size={20} />
                  )}
                  <span>{displayCondition}</span>
                </div>

                {isDailySelected ? (
                  <div className="mt-1 text-xs opacity-75 font-mono-tabular">
                    High {formatTemperature(selectedForecast.item.tempMaxC, unit)}°
                    <span aria-hidden="true"> · </span>
                    Low {formatTemperature(selectedForecast.item.tempMinC, unit)}°
                  </div>
                ) : isHourlySelected ? (
                  <div className="mt-1 text-xs opacity-75 font-mono-tabular">
                    Forecast at {selectedForecast.item.hourLabel}
                    <span aria-hidden="true"> · </span>
                    {selectedForecast.item.precipitationProbability}% precip chance
                  </div>
                ) : (
                  todayForecast && (
                    <div className="mt-1 text-xs opacity-75 font-mono-tabular">
                      H {formatTemperature(todayForecast.tempMaxC, unit)}°
                      <span aria-hidden="true"> · </span>
                      L {formatTemperature(todayForecast.tempMinC, unit)}°
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Clean hairline atmospheric metrics strip (reflects live observation or selected forecast) */}
            {(current || selectedForecast) && (
              <dl
                className={`mt-6 grid min-w-0 grid-cols-2 gap-x-4 gap-y-4 border-t pt-5 sm:grid-cols-4 lg:grid-cols-2 lg:pr-1 ${
                  isLightInk ? 'border-white/16' : 'border-slate-900/12'
                }`}
              >
                {isDailySelected ? (
                  <>
                    <div>
                      <dt className="text-xs opacity-65">Feels like range</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                        {formatTemperature(selectedForecast.item.apparentTempMinC, unit)}°–
                        {formatTemperature(selectedForecast.item.apparentTempMaxC, unit)}°{unit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs opacity-65">Precip chance</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                        {selectedForecast.item.precipitationProbabilityMax}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs opacity-65">Max wind</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                        {selectedForecast.item.windSpeedMaxKmh} km/h
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs opacity-65">Daily precip</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                        {selectedForecast.item.precipitationSumMm} mm
                      </dd>
                    </div>
                  </>
                ) : isHourlySelected ? (
                  <>
                    <div>
                      <dt className="text-xs opacity-65">Feels like</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                        {formatTemperature(selectedForecast.item.apparentTemperatureC, unit)}°{unit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs opacity-65">Humidity</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                        {selectedForecast.item.humidityPercent}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs opacity-65">Wind</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                        {selectedForecast.item.windSpeedKmh} km/h{' '}
                        {selectedForecast.item.windCompass}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs opacity-65">Precipitation</dt>
                      <dd className="font-mono-tabular mt-0.5 text-base font-medium">
                        {selectedForecast.item.precipitationMm} mm
                      </dd>
                    </div>
                  </>
                ) : (
                  current && (
                    <>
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
                    </>
                  )
                )}
              </dl>
            )}
          </>
        )}
      </div>
    </section>
  );
}
