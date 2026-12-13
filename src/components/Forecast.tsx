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
      className={`glass-card flex flex-col p-3.5 transition-colors duration-700 sm:p-4 ${
        isLightInk ? 'text-white' : 'text-slate-900'
      }`}
    >
      {/* Header row with functional segmented Hourly / 7-Day switch */}
      <div className="relative z-10 flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2 lg:gap-1.5">
          <h2 className="text-sm font-semibold tracking-tight lg:text-xs">Forecast</h2>
          {selectedForecast && (
            <button
              type="button"
              onClick={() => onSelectForecast(null)}
              className="min-h-[32px] px-1 text-xs opacity-80 underline underline-offset-4 hover:opacity-100 lg:min-h-0 lg:px-0 lg:text-[11px] lg:opacity-75"
            >
              Live
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Forecast timeframe"
          className={`flex items-center gap-0.5 rounded-lg p-0.5 ${
            isLightInk ? 'bg-white/10' : 'bg-slate-900/6'
          }`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'hourly'}
            onClick={() => setTab('hourly')}
            className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors lg:min-h-0 lg:px-2.5 lg:py-1 lg:text-[11px] ${
              tab === 'hourly'
                ? isLightInk
                  ? 'bg-white/20 text-white'
                  : 'bg-white/75 text-slate-900 shadow-2xs'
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
            className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors lg:min-h-0 lg:px-2.5 lg:py-1 lg:text-[11px] ${
              tab === 'daily'
                ? isLightInk
                  ? 'bg-white/20 text-white'
                  : 'bg-white/75 text-slate-900 shadow-2xs'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            7-Day
          </button>
        </div>
      </div>

      {/* Interactive forecast list: horizontal touch strip on mobile, compact vertical list on desktop */}
      <div className="terra-scroll relative z-10 mt-3 flex-1 min-h-0 lg:mt-2.5 lg:overflow-y-auto">
        {isLoading && hourly.length === 0 ? (
          <div className="space-y-2.5 py-1">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`h-7 rounded-md opacity-25 ${
                  isLightInk ? 'bg-white/30' : 'bg-slate-900/20'
                }`}
              />
            ))}
          </div>
        ) : tab === 'hourly' ? (
          hourly.length === 0 ? (
            <p className="py-6 text-center text-xs opacity-65 lg:py-8">
              Hourly outlook unavailable.
            </p>
          ) : (
            <>
              {/* Mobile & tablet horizontally scrollable hourly strip */}
              <ul className="terra-rail -mx-1 flex items-stretch gap-2 overflow-x-auto px-1 pb-1 snap-x snap-mandatory lg:hidden">
                {hourly.slice(0, 12).map((slot, idx) => {
                  const isSelected =
                    selectedForecast?.kind === 'hourly' &&
                    selectedForecast.item.timeIso === slot.timeIso;
                  return (
                    <li key={slot.timeIso} className="shrink-0 snap-start">
                      <button
                        type="button"
                        onClick={() => handleToggleHourly(slot)}
                        aria-pressed={isSelected}
                        className={`flex min-h-[104px] w-[72px] flex-col items-center justify-between gap-1.5 rounded-xl px-2 py-2.5 text-center transition-colors ${
                          isSelected
                            ? isLightInk
                              ? 'bg-white/22 ring-1 ring-white/35'
                              : 'bg-white/55 ring-1 ring-slate-900/15'
                            : isLightInk
                              ? 'bg-white/6 active:bg-white/15'
                              : 'bg-white/22 active:bg-white/40'
                        }`}
                      >
                        <span
                          className={`text-[11px] whitespace-nowrap ${
                            idx === 0 || isSelected ? 'font-semibold opacity-100' : 'opacity-75'
                          }`}
                        >
                          {idx === 0 ? 'Now' : slot.hourLabel}
                        </span>

                        <WeatherIcon category={slot.category} isDay={slot.isDay} size={18} />

                        <span className="font-mono-tabular text-sm font-semibold">
                          {formatTemperature(slot.temperatureC, unit)}°
                        </span>

                        <span className="font-mono-tabular h-3.5 text-[10px] leading-none opacity-65">
                          {slot.precipitationProbability > 0
                            ? `${slot.precipitationProbability}%`
                            : ''}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Desktop approved vertical hourly list */}
              <ul className="hidden space-y-0.5 lg:block">
                {hourly.slice(0, 8).map((slot, idx) => {
                  const isSelected =
                    selectedForecast?.kind === 'hourly' &&
                    selectedForecast.item.timeIso === slot.timeIso;
                  return (
                    <li key={slot.timeIso}>
                      <button
                        type="button"
                        onClick={() => handleToggleHourly(slot)}
                        aria-pressed={isSelected}
                        className={`flex w-full items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 text-left transition-colors ${
                          isSelected
                            ? isLightInk
                              ? 'bg-white/18'
                              : 'bg-white/45'
                            : isLightInk
                              ? 'hover:bg-white/10'
                              : 'hover:bg-white/25'
                        }`}
                      >
                        <span
                          className={`w-16 shrink-0 truncate text-[11px] whitespace-nowrap ${
                            idx === 0 || isSelected ? 'font-semibold opacity-100' : 'opacity-75'
                          }`}
                        >
                          {idx === 0 ? `Now · ${slot.hourLabel}` : slot.hourLabel}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <WeatherIcon category={slot.category} isDay={slot.isDay} size={14} />
                          <span className="font-mono-tabular w-7 text-right text-[10px] opacity-65">
                            {slot.precipitationProbability > 0
                              ? `${slot.precipitationProbability}%`
                              : ''}
                          </span>
                        </div>

                        <span className="font-mono-tabular w-8 text-right text-xs font-medium">
                          {formatTemperature(slot.temperatureC, unit)}°
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )
        ) : daily.length === 0 ? (
          <p className="py-6 text-center text-xs opacity-65 lg:py-8">
            Daily forecast unavailable.
          </p>
        ) : (
          <ul className="space-y-1">
            {daily.map((day, idx) => {
              const leftPct = ((day.tempMinC - weekMin) / weekSpan) * 100;
              const widthPct = Math.max(14, ((day.tempMaxC - day.tempMinC) / weekSpan) * 100);
              const isSelected =
                selectedForecast?.kind === 'daily' &&
                selectedForecast.item.dateIso === day.dateIso;

              return (
                <li key={day.dateIso}>
                  <button
                    type="button"
                    onClick={() => handleToggleDaily(day)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-xs transition-colors lg:min-h-0 lg:gap-1.5 lg:px-1.5 lg:py-1.5 lg:text-[11px] ${
                      isSelected
                        ? isLightInk
                          ? 'bg-white/18'
                          : 'bg-white/45'
                        : isLightInk
                          ? 'hover:bg-white/10 active:bg-white/14'
                          : 'hover:bg-white/25 active:bg-white/35'
                    }`}
                  >
                    <span
                      className={`w-11 shrink-0 text-left lg:w-10 ${
                        idx === 0 || isSelected ? 'font-semibold' : 'opacity-80'
                      }`}
                    >
                      {day.dayLabel}
                    </span>

                    <div className="flex w-12 shrink-0 items-center gap-1.5 lg:w-10 lg:gap-1">
                      <WeatherIcon category={day.category} isDay={true} size={14} />
                      <span className="font-mono-tabular text-[11px] opacity-65 lg:text-[10px]">
                        {day.precipitationProbabilityMax > 0
                          ? `${day.precipitationProbabilityMax}%`
                          : ''}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-1 items-center gap-2 lg:gap-1.5">
                      <span className="font-mono-tabular w-7 text-right opacity-65 lg:w-6">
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
                      <span className="font-mono-tabular w-7 text-right font-medium lg:w-6">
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
        className={`relative z-10 mt-2.5 shrink-0 border-t pt-2 text-[11px] leading-tight lg:mt-2 lg:text-[10px] ${
          isLightInk ? 'border-white/15' : 'border-slate-900/12'
        }`}
      >
        {selectedForecast?.kind === 'hourly' ? (
          <div className="flex items-center justify-between gap-1.5 opacity-85">
            <span className="truncate">
              {selectedForecast.item.hourLabel} · {selectedForecast.item.conditionLabel}
            </span>
            <span className="font-mono-tabular shrink-0">
              {selectedForecast.item.windSpeedKmh} km/h
            </span>
          </div>
        ) : selectedForecast?.kind === 'daily' ? (
          <div className="flex items-center justify-between gap-1.5 opacity-85">
            <span className="truncate">
              {selectedForecast.item.fullDateLabel} · {selectedForecast.item.conditionLabel}
            </span>
            <span className="font-mono-tabular shrink-0">
              {selectedForecast.item.precipitationSumMm} mm
            </span>
          </div>
        ) : (
          <p className="truncate opacity-60">Select hour or day for details</p>
        )}
      </div>
    </aside>
  );
}
