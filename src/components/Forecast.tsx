import { useState } from 'react';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';
import { formatTemperature } from '../features/weather/weatherNormalizer';
import type {
  DailyForecastItem,
  HourlyForecastItem,
  NormalizedWeatherData,
  SelectedForecastPeriod,
  TemperatureUnit,
} from '../features/weather/weatherTypes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastProps {
  weather: NormalizedWeatherData | null;
  env: EnvironmentProfile;
  unit: TemperatureUnit;
  isLoading: boolean;
  selectedForecast: SelectedForecastPeriod;
  onSelectForecast: (period: SelectedForecastPeriod) => void;
}

export function Forecast({
  weather,
  env,
  unit,
  isLoading,
  selectedForecast,
  onSelectForecast,
}: ForecastProps) {
  const [tab, setTab] = useState<'hourly' | 'daily'>('hourly');
  const isLightInk = env.inkTone === 'light';

  const hourly = weather?.hourly ?? [];
  const daily = weather?.daily ?? [];

  let weekMin = Infinity;
  let weekMax = -Infinity;
  for (const d of daily) {
    if (d.tempMinC < weekMin) weekMin = d.tempMinC;
    if (d.tempMaxC > weekMax) weekMax = d.tempMaxC;
  }
  const weekSpan = Math.max(1, weekMax - weekMin);

  const handleToggleHourly = (slot: HourlyForecastItem) => {
    if (selectedForecast?.kind === 'hourly' && selectedForecast.item.timeIso === slot.timeIso) {
      onSelectForecast(null);
    } else {
      onSelectForecast({ kind: 'hourly', item: slot });
    }
  };

  const handleToggleDaily = (day: DailyForecastItem) => {
    if (selectedForecast?.kind === 'daily' && selectedForecast.item.dateIso === day.dateIso) {
      onSelectForecast(null);
    } else {
      onSelectForecast({ kind: 'daily', item: day });
    }
  };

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
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-tight">Forecast</h2>
          {selectedForecast && (
            <button
              type="button"
              onClick={() => onSelectForecast(null)}
              className="text-[11px] opacity-70 underline underline-offset-4 hover:opacity-100"
            >
              Live
            </button>
          )}
        </div>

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

      {/* Interactive forecast list */}
      <div className="mt-3.5">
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
            <p className="py-6 text-center text-xs opacity-65">Hourly outlook unavailable.</p>
          ) : (
            <ul className="terra-scroll flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-x-visible">
              {hourly.slice(0, 8).map((slot, idx) => {
                const isSelected =
                  selectedForecast?.kind === 'hourly' &&
                  selectedForecast.item.timeIso === slot.timeIso;
                return (
                  <li key={slot.timeIso} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleHourly(slot)}
                      aria-pressed={isSelected}
                      className={`flex w-full flex-col items-center gap-1.5 rounded-lg px-2.5 py-2 text-left transition-colors lg:flex-row lg:justify-between lg:px-2.5 lg:py-2 ${
                        isSelected
                          ? isLightInk
                            ? 'bg-white/18'
                            : 'bg-slate-900/10'
                          : isLightInk
                            ? 'hover:bg-white/8'
                            : 'hover:bg-slate-900/5'
                      }`}
                    >
                      <span
                        className={`text-xs whitespace-nowrap lg:w-16 ${
                          idx === 0 || isSelected ? 'font-semibold opacity-100' : 'opacity-75'
                        }`}
                      >
                        {idx === 0 ? `Now · ${slot.hourLabel}` : slot.hourLabel}
                      </span>

                      <div className="flex items-center gap-2">
                        <WeatherIcon category={slot.category} isDay={slot.isDay} size={16} />
                        <span className="font-mono-tabular text-[11px] opacity-65 lg:w-8 lg:text-right">
                          {slot.precipitationProbability > 0
                            ? `${slot.precipitationProbability}%`
                            : ''}
                        </span>
                      </div>

                      <span className="font-mono-tabular text-sm font-medium lg:w-10 lg:text-right">
                        {formatTemperature(slot.temperatureC, unit)}°
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )
        ) : daily.length === 0 ? (
          <p className="py-6 text-center text-xs opacity-65">Daily forecast unavailable.</p>
        ) : (
          <ul className="space-y-0.5">
            {daily.map((day, idx) => {
              const leftPct = ((day.tempMinC - weekMin) / weekSpan) * 100;
              const widthPct = Math.max(12, ((day.tempMaxC - day.tempMinC) / weekSpan) * 100);
              const isSelected =
                selectedForecast?.kind === 'daily' &&
                selectedForecast.item.dateIso === day.dateIso;

              return (
                <li key={day.dateIso}>
                  <button
                    type="button"
                    onClick={() => handleToggleDaily(day)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2 py-2 text-xs transition-colors ${
                      isSelected
                        ? isLightInk
                          ? 'bg-white/18'
                          : 'bg-slate-900/10'
                        : isLightInk
                          ? 'hover:bg-white/8'
                          : 'hover:bg-slate-900/5'
                    }`}
                  >
                    <span
                      className={`w-12 shrink-0 text-left ${
                        idx === 0 || isSelected ? 'font-semibold' : 'opacity-80'
                      }`}
                    >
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
                      <span className="font-mono-tabular w-7 text-right font-medium">
                        {formatTemperature(day.tempMaxC, unit)}°
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Compact inline detail note for the selected forecast period */}
      <div
        className={`mt-3 border-t pt-2.5 text-[11px] ${
          isLightInk ? 'border-white/12' : 'border-slate-900/10'
        }`}
      >
        {selectedForecast?.kind === 'hourly' ? (
          <div className="flex flex-wrap items-center justify-between gap-1.5 opacity-85">
            <span>
              {selectedForecast.item.hourLabel} · {selectedForecast.item.conditionLabel}
            </span>
            <span className="font-mono-tabular">
              {selectedForecast.item.windSpeedKmh} km/h · {selectedForecast.item.precipitationMm} mm
            </span>
          </div>
        ) : selectedForecast?.kind === 'daily' ? (
          <div className="flex flex-wrap items-center justify-between gap-1.5 opacity-85">
            <span>
              {selectedForecast.item.fullDateLabel} · {selectedForecast.item.conditionLabel}
            </span>
            <span className="font-mono-tabular">
              {selectedForecast.item.precipitationSumMm} mm · {selectedForecast.item.windSpeedMaxKmh} km/h
            </span>
          </div>
        ) : (
          <p className="opacity-55">Select any hour or day to inspect forecast details.</p>
        )}
      </div>
    </aside>
  );
}
