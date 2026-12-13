import { useCallback, useEffect, useMemo, useState } from 'react';
import { AtmosphereBar } from './components/AtmosphereBar';
import { Forecast } from './components/Forecast';
import { Header } from './components/Header';
import { WeatherHUD } from './components/WeatherHUD';
import { Atmosphere } from './features/atmosphere/Atmosphere';
import { useAnimationBudget } from './features/atmosphere/useAnimationBudget';
import type { CityProfile, GeocodingSuggestion } from './features/cities/cityMetadata';
import { buildCityFromSuggestion, CURATED_CITIES } from './features/cities/cityRegistry';
import { CityScene } from './features/city-scene/CityScene';
import { mapWeatherToEnvironment } from './features/weather/environmentMapper';
import {
  applyPreviewPreset,
  type AtmospherePreviewPreset,
} from './features/weather/previewPresets';
import { fetchCityWeather } from './features/weather/weatherService';
import type {
  CurrentWeather,
  NormalizedWeatherData,
  TemperatureUnit,
} from './features/weather/weatherTypes';

const INITIAL_FALLBACK_CURRENT: CurrentWeather = {
  temperatureC: 14,
  apparentTemperatureC: 13,
  humidityPercent: 62,
  windSpeedKmh: 14,
  windDirectionDeg: 225,
  windCompass: 'SW',
  precipitationMm: 0,
  cloudCoverPercent: 35,
  weatherCode: 2,
  conditionLabel: 'Partly Cloudy',
  category: 'partly-cloudy',
  isDay: true,
  observedAtIso: new Date().toISOString(),
};

export default function App() {
  const [activeCity, setActiveCity] = useState<CityProfile>(CURATED_CITIES[0]);
  const [liveWeather, setLiveWeather] = useState<NormalizedWeatherData | null>(null);
  const [previewPreset, setPreviewPreset] = useState<AtmospherePreviewPreset | null>(null);
  const [unit, setUnit] = useState<TemperatureUnit>(() => {
    try {
      const saved = window.localStorage.getItem('terra-unit');
      return saved === 'F' ? 'F' : 'C';
    } catch {
      return 'C';
    }
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);
  const [lightningFlash, setLightningFlash] = useState<number>(0);

  const budget = useAnimationBudget();

  // Persist unit preference locally
  const handleToggleUnit = useCallback((nextUnit: TemperatureUnit) => {
    setUnit(nextUnit);
    try {
      window.localStorage.setItem('terra-unit', nextUnit);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  // Fetch live weather from Open-Meteo whenever city or manual refresh changes
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setIsLoading(true);
    setError(null);

    fetchCityWeather(
      activeCity.latitude,
      activeCity.longitude,
      controller.signal,
      refreshTick > 0
    )
      .then((data) => {
        if (!cancelled) {
          setLiveWeather(data);
          setIsLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled && err.name !== 'AbortError') {
          setError(err.message || 'Unable to fetch live weather from Open-Meteo.');
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeCity.latitude, activeCity.longitude, refreshTick]);

  // Displayed weather is live Open-Meteo by default, or clearly marked simulated preview
  const displayedWeather = useMemo<NormalizedWeatherData | null>(() => {
    if (previewPreset) {
      return applyPreviewPreset(liveWeather, previewPreset, activeCity.timezone);
    }
    return liveWeather;
  }, [liveWeather, previewPreset, activeCity.timezone]);

  const environment = useMemo(() => {
    const current = displayedWeather?.current ?? INITIAL_FALLBACK_CURRENT;
    return mapWeatherToEnvironment(current);
  }, [displayedWeather]);

  const handleSelectCuratedCity = useCallback((city: CityProfile) => {
    setActiveCity(city);
    setPreviewPreset(null);
  }, []);

  const handleSelectSuggestion = useCallback((suggestion: GeocodingSuggestion) => {
    const profile = buildCityFromSuggestion(suggestion);
    setActiveCity(profile);
    setPreviewPreset(null);
  }, []);

  const handleRefreshLive = useCallback(() => {
    setPreviewPreset(null);
    setRefreshTick((n) => n + 1);
  }, []);

  const handleLightningFlash = useCallback((intensity: number) => {
    setLightningFlash(intensity);
  }, []);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden">
      {/* Full-screen weather atmosphere engine */}
      <Atmosphere
        env={environment}
        budget={budget}
        onLightningFlash={handleLightningFlash}
      />

      {/* Clean 3-zone top navigation */}
      <Header
        activeCity={activeCity}
        env={environment}
        onSelectCuratedCity={handleSelectCuratedCity}
        onSelectSuggestion={handleSelectSuggestion}
      />

      {/* Primary living atlas stage: HUD — Stationary 3D Miniature City — Forecast */}
      <main
        className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center gap-8 px-5 py-4 sm:px-8 lg:grid lg:grid-cols-[minmax(250px,310px)_minmax(0,1fr)_minmax(270px,310px)] lg:items-center lg:gap-6 lg:px-12 lg:py-2"
        style={{ zIndex: 20 }}
      >
        {/* Left column: City identity, local time, current temperature & core readings */}
        <div className="order-1">
          <WeatherHUD
            city={activeCity}
            weather={displayedWeather}
            env={environment}
            unit={unit}
            isLoading={isLoading}
            error={error}
            onRetry={handleRefreshLive}
          />
        </div>

        {/* Center dominant anchor: Stationary 3D miniature diorama + living environment */}
        <div className="order-2 flex items-center justify-center">
          <CityScene
            city={activeCity}
            env={environment}
            budget={budget}
            lightningFlash={lightningFlash}
          />
        </div>

        {/* Right column: Compact Hourly & 7-Day Forecast */}
        <div className="order-3">
          <Forecast
            weather={displayedWeather}
            env={environment}
            unit={unit}
            isLoading={isLoading}
          />
        </div>
      </main>

      {/* Bottom control rail: Live weather vs Atmosphere Preview & °C/°F unit */}
      <AtmosphereBar
        activeCity={activeCity}
        env={environment}
        activePreviewId={previewPreset?.id ?? null}
        unit={unit}
        isLoading={isLoading}
        onSelectCity={handleSelectCuratedCity}
        onSelectLive={() => setPreviewPreset(null)}
        onSelectPreview={(preset) => setPreviewPreset(preset)}
        onToggleUnit={handleToggleUnit}
        onRefreshLive={handleRefreshLive}
      />
    </div>
  );
}
