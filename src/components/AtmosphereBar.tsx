import { RefreshCw } from 'lucide-react';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';
import {
  ATMOSPHERE_PREVIEW_PRESETS,
  type AtmospherePreviewPreset,
} from '../features/weather/previewPresets';
import type { TemperatureUnit } from '../features/weather/weatherTypes';

interface AtmosphereBarProps {
  env: EnvironmentProfile;
  activePreviewId: string | null;
  unit: TemperatureUnit;
  isLoading: boolean;
  onSelectLive: () => void;
  onSelectPreview: (preset: AtmospherePreviewPreset) => void;
  onToggleUnit: (unit: TemperatureUnit) => void;
  onRefreshLive: () => void;
}

export function AtmosphereBar({
  env,
  activePreviewId,
  unit,
  isLoading,
  onSelectLive,
  onSelectPreview,
  onToggleUnit,
  onRefreshLive,
}: AtmosphereBarProps) {
  const isLightInk = env.inkTone === 'light';

  const activePresetLabel = activePreviewId
    ? ATMOSPHERE_PREVIEW_PRESETS.find((p) => p.id === activePreviewId)?.label
    : null;

  return (
    <footer
      className={`relative w-full pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-2 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))] lg:px-12 lg:pb-6 ${
        isLightInk ? 'text-white' : 'text-slate-900'
      }`}
      style={{ zIndex: 30 }}
    >
      {/* Mobile & tablet organized Atmosphere glass card (3x3 grid + utility row) */}
      <div className="glass-card p-3.5 sm:p-4 lg:hidden">
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-tight">
            {activePresetLabel ? `Atmosphere: ${activePresetLabel} · Preview` : 'Atmosphere'}
          </span>

          <div
            role="group"
            aria-label="Temperature unit"
            className={`flex items-center rounded-lg p-0.5 ${
              isLightInk ? 'bg-white/12' : 'bg-slate-900/8'
            }`}
          >
            {(['C', 'F'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onToggleUnit(u)}
                aria-pressed={unit === u}
                className={`min-h-[32px] min-w-[36px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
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

        <div className="relative z-10 mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onSelectLive}
            aria-pressed={activePreviewId === null}
            className={`min-h-[40px] rounded-lg px-2 py-2 text-center text-xs font-medium whitespace-nowrap transition-colors ${
              activePreviewId === null
                ? isLightInk
                  ? 'bg-white text-slate-950 font-semibold'
                  : 'bg-slate-900 text-white font-semibold'
                : isLightInk
                  ? 'bg-white/8 text-white/85 active:bg-white/16'
                  : 'bg-slate-900/7 text-slate-800 active:bg-slate-900/14'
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
                aria-pressed={isSelected}
                className={`min-h-[40px] rounded-lg px-2 py-2 text-center text-xs font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? isLightInk
                      ? 'bg-white text-slate-950 font-semibold'
                      : 'bg-slate-900 text-white font-semibold'
                    : isLightInk
                      ? 'bg-white/6 text-white/80 active:bg-white/16'
                      : 'bg-slate-900/5 text-slate-700 active:bg-slate-900/12'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div
          className={`relative z-10 mt-3 flex items-center justify-between border-t pt-2.5 ${
            isLightInk ? 'border-white/14' : 'border-slate-900/10'
          }`}
        >
          <span className="text-[11px] opacity-65">Live weather sync</span>
          <button
            type="button"
            onClick={onRefreshLive}
            disabled={isLoading}
            aria-label="Refresh live weather data"
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-opacity hover:opacity-100 ${
              isLoading ? 'opacity-50' : 'opacity-85'
            }`}
          >
            <RefreshCw
              size={13}
              className={isLoading ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Desktop approved single-row bottom control rail */}
      <div
        className={`hidden border-t pt-4 lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-3 ${
          isLightInk ? 'border-white/16' : 'border-slate-900/12'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-2 text-xs font-medium opacity-65 whitespace-nowrap">
            {activePresetLabel ? `Atmosphere: ${activePresetLabel} · Preview` : 'Atmosphere'}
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
