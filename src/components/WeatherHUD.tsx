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

export interface WeatherMetricsProps {
  weather: NormalizedWeatherData | null;
  env: EnvironmentProfile;
  unit: TemperatureUnit;
  selectedForecast: SelectedForecastPeriod;
}

export function WeatherMetricsGrid({
  weather,
  env,
  unit,
  selectedForecast,
}: WeatherMetricsProps) {
  const isLightInk = env.inkTone === 'light';
  const current = weather?.current;
  const isHourlySelected = selectedForecast?.kind === 'hourly';
  const isDailySelected = selectedForecast?.kind === 'daily';

  if (!current && !selectedForecast) return null;

  return (
    <dl
      className={`grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-2 lg:gap-y-4 ${
        isLightInk ? 'border-white/16' : 'border-slate-900/12'
      }`}
    >
      {isDailySelected ? (
        <>
          <div className="min-w-0">
            <dt className="text-[11px] opacity-65 lg:text-xs">Feels like range</dt>
            <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
              {formatTemperature(selectedForecast.item.apparentTempMinC, unit)}°–
              {formatTemperature(selectedForecast.item.apparentTempMaxC, unit)}°{unit}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] opacity-65 lg:text-xs">Precip chance</dt>
            <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
              {selectedForecast.item.precipitationProbabilityMax}%
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] opacity-65 lg:text-xs">Max wind</dt>
            <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
              {selectedForecast.item.windSpeedMaxKmh} km/h
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] opacity-65 lg:text-xs">Daily precip</dt>
            <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
              {selectedForecast.item.precipitationSumMm} mm
            </dd>
          </div>
        </>
      ) : isHourlySelected ? (
        <>
          <div className="min-w-0">
            <dt className="text-[11px] opacity-65 lg:text-xs">Feels like</dt>
            <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
              {formatTemperature(selectedForecast.item.apparentTemperatureC, unit)}°{unit}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] opacity-65 lg:text-xs">Humidity</dt>
            <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
              {selectedForecast.item.humidityPercent}%
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] opacity-65 lg:text-xs">Wind</dt>
            <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
              {selectedForecast.item.windSpeedKmh} km/h {selectedForecast.item.windCompass}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] opacity-65 lg:text-xs">Precipitation</dt>
            <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
              {selectedForecast.item.precipitationMm} mm
            </dd>
          </div>
        </>
      ) : (
        current && (
          <>
            <div className="min-w-0">
              <dt className="text-[11px] opacity-65 lg:text-xs">Feels like</dt>
              <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
                {formatTemperature(current.apparentTemperatureC, unit)}°{unit}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] opacity-65 lg:text-xs">Humidity</dt>
              <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
                {current.humidityPercent}%
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] opacity-65 lg:text-xs">Wind</dt>
              <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
                {current.windSpeedKmh} km/h {current.windCompass}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] opacity-65 lg:text-xs">Precipitation</dt>
              <dd className="font-mono-tabular mt-0.5 truncate text-sm font-medium lg:text-base">
                {current.precipitationMm} mm
              </dd>
            </div>
          </>
        )
      )}
    </dl>
  );
}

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
        {/* Compact forecast-period indicator shown only when inspecting a forecast slot */}
        {(isHourlySelected || isDailySelected) && (
          <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide opacity-80">
            <span>
              {isHourlySelected
                ? `Hourly · ${selectedForecast.item.hourLabel}, ${selectedForecast.item.dateLabel}`
                : `Daily · ${selectedForecast.item.fullDateLabel}`}
            </span>
            <button
              type="button"
              onClick={onClearForecastSelection}
              className="underline underline-offset-4 opacity-90 hover:opacity-100"
            >
              Back to live
            </button>
          </div>
        )}

        {/* Primary City Display Headline + subtle Favourite toggle */}
        <div className="flex items-center gap-2 lg:items-start lg:gap-2.5">
          <h1
            className="font-display min-w-0 font-semibold tracking-tight text-balance text-[clamp(2.15rem,9vw,2.85rem)] leading-[1.06] lg:text-[clamp(2.4rem,4.4vw,4rem)] lg:leading-[1.04]"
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
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 lg:mt-1.5 lg:h-8 lg:w-8 lg:rounded-md lg:opacity-60"
          >
            <Star
              size={18}
              strokeWidth={1.75}
              fill={isFavourite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Clean unboxed location & local clock metadata with zero dangling separators */}
        <div className="mt-2.5 flex flex-col gap-1 text-[13px] opacity-80 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-0.5 sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-1.5">
            {city.isCurrentLocation && (
              <>
                <span>Current Location</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{city.region ? `${city.region}, ${city.country}` : city.country}</span>
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap opacity-85 sm:opacity-100">
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span>{dateStr}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {timeStr}
              {tzShort ? ` ${tzShort}` : ''}
            </span>
          </div>
        </div>

        {/* Honest regional artwork disclosure — location stays the searched city */}
        {city.artworkKind === 'regional-fallback' && (
          <p className="mt-2 text-xs opacity-70">
            {city.artwork.regionalLabel ?? 'Regional view'} · Live weather for {city.name}
          </p>
        )}

        {/* Concise visual-only atmosphere preview notice */}
        {activePreview && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs opacity-85">
            <span>Atmosphere: {activePreview.label} · Preview</span>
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
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="flex min-w-0 flex-wrap items-end gap-x-4 gap-y-1.5 lg:gap-x-3.5 lg:pr-1">
              <div
                className="font-display font-normal tracking-tighter tabular-nums text-[clamp(3.35rem,14vw,4.5rem)] leading-[0.92] lg:text-[clamp(3.75rem,6.2vw,5.5rem)]"
              >
                {displayTempPrimary}
              </div>

              <div className="pb-1 lg:pb-1.5">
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
                    {selectedForecast.item.hourLabel}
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

            {/* Desktop hairline atmospheric metrics strip (mobile renders compact glass strip below artwork) */}
            {(current || selectedForecast) && (
              <div
                className={`mt-6 hidden border-t pt-5 lg:block lg:pr-1 ${
                  isLightInk ? 'border-white/16' : 'border-slate-900/12'
                }`}
              >
                <WeatherMetricsGrid
                  weather={weather}
                  env={env}
                  unit={unit}
                  selectedForecast={selectedForecast}
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
