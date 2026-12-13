import { useCallback, useEffect, useMemo, useState } from 'react';
import { AtmosphereBar } from './components/AtmosphereBar';
import { Forecast } from './components/Forecast';
import { Header } from './components/Header';
import { WeatherHUD } from './components/WeatherHUD';
import { Atmosphere } from './features/atmosphere/Atmosphere';
import { useAnimationBudget } from './features/atmosphere/useAnimationBudget';
import type {
  CityProfile,
  GeocodingSuggestion,
  SavedCityEntry,
} from './features/cities/cityMetadata';
import {
  buildCityFromSavedEntry,
  buildCityFromSuggestion,
  CURATED_CITIES,
} from './features/cities/cityRegistry';
import {
  loadFavouriteCities,
  loadRecentCities,
  recordRecentCity,
  toggleFavouriteCity,
} from './features/cities/cityStorage';
import { CityScene } from './features/city-scene/CityScene';
import { mapWeatherToEnvironment } from './features/weather/environmentMapper';
import {
  buildPreviewVisualInput,
  type AtmospherePreviewPreset,
} from './features/weather/previewPresets';
import { fetchCityWeather } from './features/weather/weatherService';
import type {
  CurrentWeather,
  NormalizedWeatherData,
  SelectedForecastPeriod,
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
  const [selectedForecast, setSelectedForecast] = useState<SelectedForecastPeriod>(null);
  const [favourites, setFavourites] = useState<SavedCityEntry[]>(() => loadFavouriteCities());
  const [recentCities, setRecentCities] = useState<SavedCityEntry[]>(() => loadRecentCities());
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

  const handleToggleUnit = useCallback((nextUnit: TemperatureUnit) => {
    setUnit(nextUnit);
    try {
      window.localStorage.setItem('terra-unit', nextUnit);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  const activateCity = useCallback((city: CityProfile) => {
    setActiveCity((prev) => {
      if (prev.id !== city.id) {
        setLiveWeather(null);
      }
      return city;
    });
    setPreviewPreset(null);
    setSelectedForecast(null);
    setRecentCities((prev) => recordRecentCity(city, prev));
  }, []);

  // Record initial city in recently viewed once on mount if empty
  useEffect(() => {
    setRecentCities((prev) =>
      prev.length === 0 ? recordRecentCity(CURATED_CITIES[0], prev) : prev
    );
  }, []);

  // Fetch live weather from Open-Meteo using the selected city's exact coordinates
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

  // Visual atmosphere precedence:
  // 1) Explicit visual-only Atmosphere Preview (never modifies live readings!)
  // 2) Selected Hourly or Daily Forecast period (reflects that period's weather mood)
  // 3) Live Open-Meteo current observation
  const environment = useMemo(() => {
    if (previewPreset) {
      return mapWeatherToEnvironment(buildPreviewVisualInput(previewPreset));
    }

    if (selectedForecast?.kind === 'hourly') {
      const slot = selectedForecast.item;
      return mapWeatherToEnvironment({
        ...(liveWeather?.current ?? INITIAL_FALLBACK_CURRENT),
        category: slot.category,
        isDay: slot.isDay,
        windSpeedKmh: slot.windSpeedKmh,
        precipitationMm: slot.precipitationMm,
        conditionLabel: slot.conditionLabel,
        weatherCode: slot.weatherCode,
      });
    }

    if (selectedForecast?.kind === 'daily') {
      const day = selectedForecast.item;
      return mapWeatherToEnvironment({
        ...(liveWeather?.current ?? INITIAL_FALLBACK_CURRENT),
        category: day.category,
        isDay: true,
        windSpeedKmh: day.windSpeedMaxKmh,
        precipitationMm: day.precipitationSumMm,
        conditionLabel: day.conditionLabel,
        weatherCode: day.weatherCode,
      });
    }

    return mapWeatherToEnvironment(liveWeather?.current ?? INITIAL_FALLBACK_CURRENT);
  }, [liveWeather, previewPreset, selectedForecast]);

  const isActiveFavourite = useMemo(
    () => favourites.some((item) => item.id === activeCity.id),
    [favourites, activeCity.id]
  );

  const handleToggleFavouriteCity = useCallback((city: CityProfile) => {
    setFavourites((prev) => toggleFavouriteCity(city, prev));
  }, []);

  const handleSelectSuggestion = useCallback(
    (suggestion: GeocodingSuggestion) => {
      activateCity(buildCityFromSuggestion(suggestion));
    },
    [activateCity]
  );

  const handleSelectSavedCity = useCallback(
    (entry: SavedCityEntry) => {
      activateCity(buildCityFromSavedEntry(entry));
    },
    [activateCity]
  );

  const handleRefreshLive = useCallback(() => {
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
        favourites={favourites}
        recentCities={recentCities}
        onSelectCuratedCity={activateCity}
        onSelectSuggestion={handleSelectSuggestion}
        onSelectSavedCity={handleSelectSavedCity}
        onSelectCurrentLocation={activateCity}
        onToggleFavouriteCity={handleToggleFavouriteCity}
      />

      {/* Primary living atlas stage: HUD — Stationary 3D Miniature City — Forecast */}
      <main
        className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center gap-8 px-5 py-4 sm:px-8 lg:grid lg:grid-cols-[minmax(220px,265px)_minmax(0,1fr)_minmax(250px,275px)] lg:items-center lg:gap-2 lg:overflow-hidden lg:px-12 lg:py-2 xl:gap-3"
        style={{ zIndex: 20 }}
      >
        {/* Left column: Floating editorial typography over continuous atmosphere */}
        <div className="relative z-20 order-1 min-w-0">
          <WeatherHUD
            city={activeCity}
            weather={liveWeather}
            env={environment}
            unit={unit}
            isLoading={isLoading}
            error={error}
            isFavourite={isActiveFavourite}
            selectedForecast={selectedForecast}
            activePreview={previewPreset}
            onToggleFavourite={() => handleToggleFavouriteCity(activeCity)}
            onClearForecastSelection={() => setSelectedForecast(null)}
            onClearPreview={() => setPreviewPreset(null)}
            onRetry={handleRefreshLive}
          />
        </div>

        {/* Center dominant anchor: Stationary 3D miniature diorama + living environment */}
        <div className="relative z-10 order-2 flex w-full min-w-0 items-center justify-center overflow-visible">
          <CityScene
            city={activeCity}
            env={environment}
            budget={budget}
            lightningFlash={lightningFlash}
          />
        </div>

        {/* Right column: Frosted-glass interactive Hourly & 7-Day Forecast */}
        <div className="relative z-20 order-3">
          <Forecast
            weather={liveWeather}
            env={environment}
            unit={unit}
            isLoading={isLoading}
            selectedForecast={selectedForecast}
            onSelectForecast={setSelectedForecast}
          />
        </div>
      </main>

      {/* Bottom control rail: Live weather vs visual-only Atmosphere Preview & °C/°F unit */}
      <AtmosphereBar
        activeCity={activeCity}
        env={environment}
        activePreviewId={previewPreset?.id ?? null}
        unit={unit}
        isLoading={isLoading}
        onSelectCity={activateCity}
        onSelectLive={() => setPreviewPreset(null)}
        onSelectPreview={(preset) => setPreviewPreset(preset)}
        onToggleUnit={handleToggleUnit}
        onRefreshLive={handleRefreshLive}
      />
    </div>
  );
}
