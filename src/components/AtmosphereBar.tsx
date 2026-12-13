import { RefreshCw } from 'lucide-react';
import type { CityProfile } from '../features/cities/cityMetadata';
import { CURATED_CITIES } from '../features/cities/cityRegistry';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';
import {
  ATMOSPHERE_PREVIEW_PRESETS,
  type AtmospherePreviewPreset,
} from '../features/weather/previewPresets';
import type { TemperatureUnit } from '../features/weather/weatherTypes';

interface AtmosphereBarProps {
  activeCity: CityProfile;
  env: EnvironmentProfile;
  activePreviewId: string | null;
  unit: TemperatureUnit;
  isLoading: boolean;
  isLocatingCurrent?: boolean;
  onSelectCity: (city: CityProfile) => void;
  onRequestCurrentLocation: () => void;
  onSelectLive: () => void;
  onSelectPreview: (preset: AtmospherePreviewPreset) => void;
  onToggleUnit: (unit: TemperatureUnit) => void;
  onRefreshLive: () => void;
}

export function AtmosphereBar({
  activeCity,
  env,
  activePreviewId,
  unit,
  isLoading,
  isLocatingCurrent = false,
  onSelectCity,
  onRequestCurrentLocation,
  onSelectLive,
  onSelectPreview,
  onToggleUnit,
  onRefreshLive,
}: AtmosphereBarProps) {
  const isLightInk = env.inkTone === 'light';
  const isCurrentLocationActive = Boolean(activeCity.isCurrentLocation);

  return (
    <footer
      className={`relative w-full px-5 pb-6 pt-2 sm:px-8 lg:px-12 ${
        isLightInk ? 'text-white' : 'text-slate-900'
      }`}
      style={{ zIndex: 30 }}
    >
      {/* Mobile-only curated city switcher */}
      <div className="terra-scroll mb-3 flex items-center gap-4 overflow-x-auto pb-1 md:hidden">
        {CURATED_CITIES.map((city) => {
          const isActive = !isCurrentLocationActive && activeCity.id === city.id;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectCity(city)}
              className={`border-b-2 pb-1 text-sm whitespace-nowrap shrink-0 transition-opacity ${
                isActive
                  ? isLightInk
                    ? 'border-white font-semibold opacity-100'
                    : 'border-slate-900 font-semibold opacity-100'
                  : 'border-transparent opacity-65'
              }`}
            >
              {city.name}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onRequestCurrentLocation}
          disabled={isLocatingCurrent}
          className={`border-b-2 pb-1 text-sm whitespace-nowrap shrink-0 transition-opacity ${
            isCurrentLocationActive
              ? isLightInk
                ? 'border-white font-semibold opacity-100'
                : 'border-slate-900 font-semibold opacity-100'
              : isLocatingCurrent
                ? 'border-transparent opacity-45'
                : 'border-transparent opacity-65'
          }`}
        >
          Current Location
        </button>
      </div>

      {/* Main bottom control rail: Live Atmosphere vs Visual-Only Preview + Unit toggle */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
          isLightInk ? 'border-white/16' : 'border-slate-900/12'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-2 text-xs font-medium opacity-65 whitespace-nowrap">
            {activePreviewId ? 'Preview (visual only)' : 'Atmosphere'}
          </span>

          <button
            type="button"
            onClick={onSelectLive}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activePreviewId === null
                ? isLightInk
                  ? 'bg-white text-slate-950'
                  : 'bg-slate-900 text-white'
                : isLightInk
                  ? 'bg-white/10 text-white/85 hover:bg-white/18'
                  : 'bg-slate-900/7 text-slate-800 hover:bg-slate-900/13'
            }`}
          >
            Live Weather
          </button>

          {ATMOSPHERE_PREVIEW_PRESETS.map((preset) => {
            const isSelected = activePreviewId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreview(preset)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? isLightInk
                      ? 'bg-white text-slate-950'
                      : 'bg-slate-900 text-white'
                    : isLightInk
                      ? 'text-white/75 hover:bg-white/12 hover:text-white'
                      : 'text-slate-700 hover:bg-slate-900/8 hover:text-slate-950'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Right utility controls: Refresh Live & Temperature Unit */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRefreshLive}
            disabled={isLoading}
            aria-label="Refresh live weather data"
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-opacity hover:opacity-100 ${
              isLoading ? 'opacity-50' : 'opacity-75'
            }`}
          >
            <RefreshCw
              size={13}
              className={isLoading ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <div
            role="group"
            aria-label="Temperature unit"
            className={`flex items-center rounded-md p-0.5 ${
              isLightInk ? 'bg-white/12' : 'bg-slate-900/8'
            }`}
          >
            {(['C', 'F'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onToggleUnit(u)}
                aria-pressed={unit === u}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  unit === u
                    ? isLightInk
                      ? 'bg-white/22 text-white'
                      : 'bg-white text-slate-900 shadow-xs'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                °{u}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
