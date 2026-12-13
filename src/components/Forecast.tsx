import { useState } from 'react';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';
import { formatTemperature } from '../features/weather/weatherNormalizer';
import type { NormalizedWeatherData, TemperatureUnit } from '../features/weather/weatherTypes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastProps {
  weather: NormalizedWeatherData | null;
  env: EnvironmentProfile;
  unit: TemperatureUnit;
  isLoading: boolean;
}

export function Forecast({ weather, env, unit, isLoading }: ForecastProps) {
  const [tab, setTab] = useState<'hourly' | 'daily'>('hourly');
  const isLightInk = env.inkTone === 'light';

  const hourly = weather?.hourly ?? [];
  const daily = weather?.daily ?? [];

  // Compute weekly min/max for proportional temperature range bars
  let weekMin = Infinity;
  let weekMax = -Infinity;
  for (const d of daily) {
    if (d.tempMinC < weekMin) weekMin = d.tempMinC;
    if (d.tempMaxC > weekMax) weekMax = d.tempMaxC;
  }
  const weekSpan = Math.max(1, weekMax - weekMin);

  return (
    <aside
      aria-label="Weather forecast"
      className={`rounded-2xl border p-5 backdrop-blur-md transition-colors duration-700 ${
        isLightInk ? 'text-white' : 'text-slate-900'
      }`}
      style={{
        backgroundColor: env.surfaceBg,
        borderColor: env.surfaceBorder,
      }}
    >
      {/* Header row with functional segmented Hourly / 7-Day switch */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight">Forecast</h2>

        <div
          role="tablist"
          aria-label="Forecast timeframe"
          className={`flex items-center gap-1 rounded-lg p-0.5 ${
            isLightInk ? 'bg-white/10' : 'bg-slate-900/7'
          }`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'hourly'}
            onClick={() => setTab('hourly')}
            className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === 'hourly'
                ? isLightInk
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-slate-900 shadow-xs'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Hourly
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'daily'}
            onClick={() => setTab('daily')}
            className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === 'daily'
                ? isLightInk
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-slate-900 shadow-xs'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            7-Day
          </button>
        </div>
      </div>

      {/* Forecast content */}
      <div className="mt-4">
        {isLoading && hourly.length === 0 ? (
          <div className="space-y-3 py-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-8 rounded-md opacity-25 ${
                  isLightInk ? 'bg-white/30' : 'bg-slate-900/20'
                }`}
              />
            ))}
          </div>
        ) : tab === 'hourly' ? (
          hourly.length === 0 ? (
            <p className="py-6 text-center text-xs opacity-65">
              Hourly outlook unavailable.
            </p>
          ) : (
            <ul className="terra-scroll flex gap-3 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-x-visible lg:divide-y lg:divide-current/10">
              {hourly.slice(0, 8).map((slot, idx) => (
                <li
                  key={slot.timeIso}
                  className="flex shrink-0 flex-col items-center gap-1.5 px-2.5 py-2 lg:flex-row lg:justify-between lg:px-0 lg:py-2.5"
                >
                  <span
                    className={`text-xs whitespace-nowrap lg:w-14 ${
                      idx === 0 ? 'font-semibold opacity-100' : 'opacity-75'
                    }`}
                  >
                    {slot.hourLabel}
                  </span>

                  <div className="flex items-center gap-2">
                    <WeatherIcon category={slot.category} isDay={slot.isDay} size={16} />
                    <span className="font-mono-tabular text-[11px] opacity-65 lg:w-9 lg:text-right">
                      {slot.precipitationProbability > 0 ? `${slot.precipitationProbability}%` : ''}
                    </span>
                  </div>

                  <span className="font-mono-tabular text-sm font-medium lg:w-10 lg:text-right">
                    {formatTemperature(slot.temperatureC, unit)}°
                  </span>
                </li>
              ))}
            </ul>
          )
        ) : daily.length === 0 ? (
          <p className="py-6 text-center text-xs opacity-65">
            Daily forecast unavailable.
          </p>
        ) : (
          <ul className="divide-y divide-current/10">
            {daily.map((day, idx) => {
              const leftPct = ((day.tempMinC - weekMin) / weekSpan) * 100;
              const widthPct = Math.max(12, ((day.tempMaxC - day.tempMinC) / weekSpan) * 100);
              return (
                <li
                  key={day.dateIso}
                  className="flex items-center justify-between gap-2.5 py-2.5 text-xs"
                >
                  <span className={`w-12 shrink-0 ${idx === 0 ? 'font-semibold' : 'opacity-80'}`}>
                    {day.dayLabel}
                  </span>

                  <div className="flex w-14 shrink-0 items-center gap-1.5">
                    <WeatherIcon category={day.category} isDay={true} size={15} />
                    <span className="font-mono-tabular text-[11px] opacity-65">
                      {day.precipitationProbabilityMax > 0
                        ? `${day.precipitationProbabilityMax}%`
                        : ''}
                    </span>
                  </div>

                  <div className="flex flex-1 items-center gap-2">
                    <span className="font-mono-tabular w-7 text-right opacity-65">
                      {formatTemperature(day.tempMinC, unit)}°
                    </span>
                    <div
                      className={`relative h-1.5 flex-1 overflow-hidden rounded-full ${
                        isLightInk ? 'bg-white/15' : 'bg-slate-900/12'
                      }`}
                    >
                      <div
                        className="absolute top-0 bottom-0 rounded-full"
                        style={{
                          left: `${leftPct}%`,
                          width: `${Math.min(100 - leftPct, widthPct)}%`,
                          backgroundColor: env.accentColor,
                        }}
                      />
                    </div>
                    <span className="font-mono-tabular w-7 font-medium">
                      {formatTemperature(day.tempMaxC, unit)}°
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
