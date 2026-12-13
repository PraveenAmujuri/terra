import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { AtmosphereBar } from './components/AtmosphereBar';
import { Forecast } from './components/Forecast';
import { Header } from './components/Header';
import { WeatherHUD, WeatherMetricsGrid } from './components/WeatherHUD';
import { Atmosphere } from './features/atmosphere/Atmosphere';
import {
  TransitionMist,
  type CityTransitionPhase,
} from './features/atmosphere/TransitionMist';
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
  getGeolocationPermissionState,
  resolveBrowserCurrentLocation,
  resolveInitialBrowserLocationOnce,
} from './features/cities/citySearch';
import {
  loadFavouriteCities,
  loadRecentCities,
  recordRecentCity,
  toggleFavouriteCity,
} from './features/cities/cityStorage';
import { CityScene } from './features/city-scene/CityScene';
import {
  prepareDioramaCutout,
  type DioramaCutoutResult,
} from './features/city-scene/dioramaMatting';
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

/**
 * Calm neutral fallback used ONLY if the initial weather API request fails
 * before any live data has ever been received. Never used during city switches.
 */
const OFFLINE_INITIAL_FALLBACK: CurrentWeather = {
  temperatureC: 14,
  apparentTemperatureC: 13,
  humidityPercent: 68,
  windSpeedKmh: 12,
  windDirectionDeg: 225,
  windCompass: 'SW',
  precipitationMm: 0,
  cloudCoverPercent: 65,
  weatherCode: 3,
  conditionLabel: 'Overcast',
  category: 'overcast',
  isDay: false,
  observedAtIso: new Date().toISOString(),
};

interface CommittedScene {
  city: CityProfile;
  weather: NormalizedWeatherData | null;
  cutout: DioramaCutoutResult;
  weatherError: string | null;
}

type StatusNotice =
  | {
      kind: 'switch-error';
      city: CityProfile;
      message: string;
    }
  | {
      kind: 'location-error';
      message: string;
    };

export default function App() {
  const [committed, setCommitted] = useState<CommittedScene | null>(null);
  const [initialRevealed, setInitialRevealed] = useState<boolean>(false);
  const [pendingCity, setPendingCity] = useState<CityProfile | null>(null);
  const [transitionPhase, setTransitionPhase] = useState<CityTransitionPhase>('idle');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLocatingCurrent, setIsLocatingCurrent] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<StatusNotice | null>(null);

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
  const [lightningFlash, setLightningFlash] = useState<number>(0);

  const budget = useAnimationBudget();

  // Refs prevent stale closures and race conditions across overlapping city requests
  const committedRef = useRef<CommittedScene | null>(null);
  committedRef.current = committed;

  const pendingCityRef = useRef<CityProfile | null>(null);
  pendingCityRef.current = pendingCity;

  const reducedMotionRef = useRef<boolean>(budget.reducedMotion);
  reducedMotionRef.current = budget.reducedMotion;

  const requestSeqRef = useRef<number>(0);
  const inFlightAbortRef = useRef<AbortController | null>(null);
  const veilTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const hasUserSelectedCityRef = useRef<boolean>(false);
  const isLocatingRef = useRef<boolean>(false);

  const clearTransitionTimers = useCallback(() => {
    if (veilTimerRef.current !== null) {
      window.clearTimeout(veilTimerRef.current);
      veilTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  const handleToggleUnit = useCallback((nextUnit: TemperatureUnit) => {
    setUnit(nextUnit);
    try {
      window.localStorage.setItem('terra-unit', nextUnit);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  // Coordinated cinematic city switcher:
  // retains existing scene under a soft mist/blur veil until both the new city's
  // artwork cutout and real weather data are ready, then updates everything atomically.
  const requestCitySwitch = useCallback(
    (nextCity: CityProfile, options?: { userInitiated?: boolean }) => {
      if (options?.userInitiated !== false) {
        hasUserSelectedCityRef.current = true;
      }

      const current = committedRef.current;
      if (!current) return;

      // Avoid redundant transition if already displaying this exact city & mode cleanly
      if (
        current.city.id === nextCity.id &&
        Boolean(current.city.isCurrentLocation) === Boolean(nextCity.isCurrentLocation) &&
        !pendingCityRef.current &&
        current.weather !== null
      ) {
        setPreviewPreset(null);
        setSelectedForecast(null);
        setStatusNotice(null);
        return;
      }

      if (
        pendingCityRef.current?.id === nextCity.id &&
        Boolean(pendingCityRef.current.isCurrentLocation) === Boolean(nextCity.isCurrentLocation)
      ) {
        return;
      }

      clearTransitionTimers();
      inFlightAbortRef.current?.abort();

      const controller = new AbortController();
      inFlightAbortRef.current = controller;
      const seq = ++requestSeqRef.current;
      const startedAt = performance.now();

      setIsRefreshing(false);
      setStatusNotice(null);
      setPendingCity(nextCity);
      setTransitionPhase('veiling');

      const weatherPromise = fetchCityWeather(
        nextCity.latitude,
        nextCity.longitude,
        controller.signal,
        false
      );
      const cutoutPromise = prepareDioramaCutout(
        nextCity.artwork.dioramaUrl,
        nextCity.artwork.latticeSkyCutoffY ?? 0.35
      );

      Promise.all([weatherPromise, cutoutPromise])
        .then(([newWeather, newCutout]) => {
          if (seq !== requestSeqRef.current || controller.signal.aborted) return;

          const commitNow = () => {
            if (seq !== requestSeqRef.current || controller.signal.aborted) return;

            setCommitted({
              city: nextCity,
              weather: newWeather,
              cutout: newCutout,
              weatherError: null,
            });
            setPreviewPreset(null);
            setSelectedForecast(null);
            setPendingCity(null);
            setRecentCities((prev) => recordRecentCity(nextCity, prev));
            setTransitionPhase('revealing');

            const revealMs = reducedMotionRef.current ? 200 : 580;
            revealTimerRef.current = window.setTimeout(() => {
              if (seq === requestSeqRef.current) {
                setTransitionPhase('idle');
              }
            }, revealMs);
          };

          const minVeilMs = reducedMotionRef.current ? 0 : 340;
          const remaining = Math.max(0, minVeilMs - (performance.now() - startedAt));

          if (remaining <= 16) {
            commitNow();
          } else {
            veilTimerRef.current = window.setTimeout(commitNow, remaining);
          }
        })
        .catch((err: Error) => {
          if (
            seq !== requestSeqRef.current ||
            controller.signal.aborted ||
            err.name === 'AbortError'
          ) {
            return;
          }

          // Retain the existing scene intact on failure — never reset to default conditions
          setPendingCity(null);
          setTransitionPhase('idle');
          setStatusNotice({
            kind: 'switch-error',
            city: nextCity,
            message: err.message || `Unable to load live weather for ${nextCity.name}.`,
          });
        });
    },
    [clearTransitionTimers]
  );

  // Initial load + automatic browser geolocation on launch:
  // Prioritizes Current Location whenever location permission is granted (or accepted on open)
  // so the Current Location tab opens directly without flashing London first;
  // if denied, unavailable, or ignored, falls back to London cleanly.
  useEffect(() => {
    let effectCancelled = false;
    let fallbackTimerId: number | null = null;
    let londonFallbackStarted = false;

    const clearFallbackTimer = () => {
      if (fallbackTimerId !== null) {
        window.clearTimeout(fallbackTimerId);
        fallbackTimerId = null;
      }
    };

    const loadInitialCity = (targetCity: CityProfile, recordDefaultHistory: boolean) => {
      inFlightAbortRef.current?.abort();
      const controller = new AbortController();
      inFlightAbortRef.current = controller;
      const seq = ++requestSeqRef.current;

      if (recordDefaultHistory) {
        setRecentCities((prev) =>
          prev.length === 0 ? recordRecentCity(targetCity, prev) : prev
        );
      }

      const cutoutPromise = prepareDioramaCutout(
        targetCity.artwork.dioramaUrl,
        targetCity.artwork.latticeSkyCutoffY ?? 0.35
      );
      const weatherPromise = fetchCityWeather(
        targetCity.latitude,
        targetCity.longitude,
        controller.signal,
        false
      );

      Promise.all([weatherPromise, cutoutPromise])
        .then(([weather, cutout]) => {
          if (effectCancelled || seq !== requestSeqRef.current || controller.signal.aborted) {
            return;
          }
          setCommitted({
            city: targetCity,
            weather,
            cutout,
            weatherError: null,
          });
          if (targetCity.isCurrentLocation) {
            setRecentCities((prev) => recordRecentCity(targetCity, prev));
          }
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setInitialRevealed(true);
            });
          });
        })
        .catch(async (err: Error) => {
          if (
            effectCancelled ||
            seq !== requestSeqRef.current ||
            controller.signal.aborted ||
            err.name === 'AbortError'
          ) {
            return;
          }
          const cutout = await cutoutPromise;
          if (effectCancelled || seq !== requestSeqRef.current || controller.signal.aborted) {
            return;
          }
          setCommitted({
            city: targetCity,
            weather: null,
            cutout,
            weatherError: err.message || 'Unable to fetch live weather.',
          });
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setInitialRevealed(true);
            });
          });
        });
    };

    const startLondonFallbackOnce = () => {
      if (
        effectCancelled ||
        londonFallbackStarted ||
        committedRef.current ||
        hasUserSelectedCityRef.current
      ) {
        return;
      }
      londonFallbackStarted = true;
      loadInitialCity(CURATED_CITIES[0], true);
    };

    const bootstrapInitialCity = async () => {
      const permissionState = await getGeolocationPermissionState();
      if (effectCancelled || hasUserSelectedCityRef.current) return;

      // Permission denied or unsupported: immediately load London
      if (permissionState === 'denied') {
        startLondonFallbackOnce();
        return;
      }

      // If prompt is pending user decision, wait briefly so granting permission opens
      // directly on Current Location without flashing London, while never stalling forever
      if (permissionState === 'prompt') {
        fallbackTimerId = window.setTimeout(() => {
          startLondonFallbackOnce();
        }, 3500);
      }

      resolveInitialBrowserLocationOnce()
        .then((geoCity) => {
          clearFallbackTimer();
          if (effectCancelled || hasUserSelectedCityRef.current) return;

          if (committedRef.current) {
            requestCitySwitch(geoCity, { userInitiated: false });
          } else {
            loadInitialCity(geoCity, false);
          }
        })
        .catch(() => {
          clearFallbackTimer();
          // Permission denied, unavailable, or timed out: keep default London silently
          startLondonFallbackOnce();
        });
    };

    void bootstrapInitialCity();

    return () => {
      effectCancelled = true;
      clearFallbackTimer();
      inFlightAbortRef.current?.abort();
      clearTransitionTimers();
    };
  }, [clearTransitionTimers, requestCitySwitch]);

  // Navbar / mobile "Current Location" action
  const handleRequestCurrentLocation = useCallback(async () => {
    if (isLocatingRef.current) return;
    hasUserSelectedCityRef.current = true;
    isLocatingRef.current = true;
    setIsLocatingCurrent(true);
    setStatusNotice(null);

    try {
      const geoCity = await resolveBrowserCurrentLocation();
      requestCitySwitch(geoCity, { userInitiated: true });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Location access is needed to show weather for your current location.';
      setStatusNotice({
        kind: 'location-error',
        message,
      });
    } finally {
      isLocatingRef.current = false;
      setIsLocatingCurrent(false);
    }
  }, [requestCitySwitch]);

  // Manual live weather refresh for the currently displayed city
  const handleRefreshLive = useCallback(() => {
    const current = committedRef.current;
    if (!current) return;

    clearTransitionTimers();
    inFlightAbortRef.current?.abort();

    const controller = new AbortController();
    inFlightAbortRef.current = controller;
    const seq = ++requestSeqRef.current;
    const targetCity = current.city;

    setPendingCity(null);
    setTransitionPhase('idle');
    setStatusNotice(null);
    setIsRefreshing(true);

    fetchCityWeather(targetCity.latitude, targetCity.longitude, controller.signal, true)
      .then((freshWeather) => {
        if (seq !== requestSeqRef.current || controller.signal.aborted) return;
        setCommitted((prev) =>
          prev && prev.city.id === targetCity.id
            ? { ...prev, weather: freshWeather, weatherError: null }
            : prev
        );
        setIsRefreshing(false);
      })
      .catch((err: Error) => {
        if (
          seq !== requestSeqRef.current ||
          controller.signal.aborted ||
          err.name === 'AbortError'
        ) {
          return;
        }
        setIsRefreshing(false);
        if (committedRef.current?.weather) {
          setStatusNotice({
            kind: 'switch-error',
            city: targetCity,
            message: err.message || 'Unable to refresh live weather right now.',
          });
        } else {
          setCommitted((prev) =>
            prev
              ? {
                  ...prev,
                  weatherError: err.message || 'Unable to fetch live weather.',
                }
              : prev
          );
        }
      });
  }, [clearTransitionTimers]);

  // Visual atmosphere derived strictly from committed scene (never from an unready switch)
  const environment = useMemo(() => {
    if (previewPreset) {
      return mapWeatherToEnvironment(buildPreviewVisualInput(previewPreset));
    }

    const baseCurrent = committed?.weather?.current ?? OFFLINE_INITIAL_FALLBACK;

    if (selectedForecast?.kind === 'hourly') {
      const slot = selectedForecast.item;
      return mapWeatherToEnvironment({
        ...baseCurrent,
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
        ...baseCurrent,
        category: day.category,
        isDay: true,
        windSpeedKmh: day.windSpeedMaxKmh,
        precipitationMm: day.precipitationSumMm,
        conditionLabel: day.conditionLabel,
        weatherCode: day.weatherCode,
      });
    }

    return mapWeatherToEnvironment(baseCurrent);
  }, [committed?.weather?.current, previewPreset, selectedForecast]);

  const isActiveFavourite = useMemo(
    () => (committed ? favourites.some((item) => item.id === committed.city.id) : false),
    [favourites, committed]
  );

  const handleToggleFavouriteCity = useCallback((city: CityProfile) => {
    setFavourites((prev) => toggleFavouriteCity(city, prev));
  }, []);

  const handleSelectSuggestion = useCallback(
    (suggestion: GeocodingSuggestion) => {
      requestCitySwitch(buildCityFromSuggestion(suggestion));
    },
    [requestCitySwitch]
  );

  const handleSelectSavedCity = useCallback(
    (entry: SavedCityEntry) => {
      requestCitySwitch(buildCityFromSavedEntry(entry));
    },
    [requestCitySwitch]
  );

  const handleLightningFlash = useCallback((intensity: number) => {
    setLightningFlash(intensity);
  }, []);

  // Neutral quiet atmospheric backdrop while waiting for initial city's real weather
  if (!committed) {
    return (
      <div
        className="relative min-h-screen w-full"
        style={{
          background: 'linear-gradient(180deg, #0E1726 0%, #162236 52%, #203048 100%)',
        }}
        aria-busy="true"
        aria-label="Preparing Living Weather Atlas"
      />
    );
  }

  const isVeiling = transitionPhase === 'veiling';
  const isRevealing = transitionPhase === 'revealing';
  const isLightInk = environment.inkTone === 'light';
  const stageOpacity = !initialRevealed ? 0 : isVeiling ? (budget.reducedMotion ? 0.8 : 0.68) : 1;
  const stageFilter =
    isVeiling && !budget.reducedMotion
      ? 'blur(7px)'
      : isRevealing && !budget.reducedMotion
        ? 'blur(0px)'
        : undefined;
  const stageTransform =
    isVeiling && !budget.reducedMotion
      ? 'scale(0.992)'
      : isRevealing && !budget.reducedMotion
        ? 'scale(1)'
        : undefined;
  const stageTransition = budget.reducedMotion
    ? 'opacity 200ms ease'
    : isVeiling
      ? 'opacity 340ms cubic-bezier(0.22, 1, 0.36, 1), filter 340ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'opacity 580ms cubic-bezier(0.22, 1, 0.36, 1), filter 580ms cubic-bezier(0.22, 1, 0.36, 1), transform 580ms cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div
      className="relative flex min-h-screen w-full flex-col justify-between overflow-x-clip"
      style={{
        opacity: initialRevealed ? 1 : 0,
        transition: budget.reducedMotion
          ? 'opacity 200ms ease'
          : 'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Full-screen weather atmosphere engine */}
      <Atmosphere
        env={environment}
        budget={budget}
        onLightningFlash={handleLightningFlash}
      />

      {/* Soft drifting mist / cloud veil during city transitions */}
      <TransitionMist
        phase={transitionPhase}
        inkTone={environment.inkTone}
        reducedMotion={budget.reducedMotion}
      />

      {/* Clean 3-zone top navigation */}
      <Header
        activeCity={committed.city}
        env={environment}
        favourites={favourites}
        recentCities={recentCities}
        isLocatingCurrent={isLocatingCurrent}
        onSelectCuratedCity={requestCitySwitch}
        onSelectSuggestion={handleSelectSuggestion}
        onSelectSavedCity={handleSelectSavedCity}
        onSelectCurrentLocation={requestCitySwitch}
        onRequestCurrentLocation={handleRequestCurrentLocation}
        onToggleFavouriteCity={handleToggleFavouriteCity}
      />

      {/* Primary living atlas stage: HUD — Stationary 3D Miniature City — Forecast */}
      <main
        className="terra-mobile-stage relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center gap-5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-5 pb-4 sm:gap-6 sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))] lg:grid lg:grid-cols-[minmax(220px,265px)_minmax(0,1fr)_minmax(250px,275px)] lg:items-center lg:gap-2 lg:px-12 lg:py-2 xl:gap-3"
        style={{
          zIndex: 20,
          opacity: stageOpacity,
          filter: stageFilter,
          transform: stageTransform,
          transition: stageTransition,
        }}
      >
        {/* Left column: Floating editorial typography over continuous atmosphere */}
        <div className="relative z-20 order-1 min-w-0">
          <WeatherHUD
            city={committed.city}
            weather={committed.weather}
            env={environment}
            unit={unit}
            isLoading={false}
            error={committed.weatherError}
            isFavourite={isActiveFavourite}
            selectedForecast={selectedForecast}
            activePreview={previewPreset}
            onToggleFavourite={() => handleToggleFavouriteCity(committed.city)}
            onClearForecastSelection={() => setSelectedForecast(null)}
            onClearPreview={() => setPreviewPreset(null)}
            onRetry={handleRefreshLive}
          />
        </div>

        {/* Center dominant anchor: Stationary 3D miniature diorama + living environment */}
        <div className="relative z-10 order-2 flex w-full min-w-0 items-center justify-center overflow-visible">
          <CityScene
            city={committed.city}
            env={environment}
            budget={budget}
            lightningFlash={lightningFlash}
            cutout={committed.cutout}
          />
        </div>

        {/* Mobile-only compact glass weather details strip placed cleanly below city artwork */}
        {(committed.weather?.current || selectedForecast) && (
          <div
            className={`terra-mobile-full glass-card relative z-20 order-3 px-4 py-3 lg:hidden ${
              isLightInk ? 'text-white' : 'text-slate-900'
            }`}
          >
            <WeatherMetricsGrid
              weather={committed.weather}
              env={environment}
              unit={unit}
              selectedForecast={selectedForecast}
            />
          </div>
        )}

        {/* Right column: Frosted-glass interactive Hourly & 7-Day Forecast */}
        <div className="terra-mobile-full relative z-20 order-4 lg:order-3">
          <Forecast
            weather={committed.weather}
            env={environment}
            unit={unit}
            isLoading={false}
            selectedForecast={selectedForecast}
            onSelectForecast={setSelectedForecast}
          />
        </div>
      </main>

      {/* Non-disruptive notice if a city switch, refresh, or manual location check fails */}
      {statusNotice && (
        <div
          role="status"
          className={`fixed bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] left-1/2 z-40 flex w-[min(calc(100vw-1.5rem),28rem)] -translate-x-1/2 items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs shadow-lg backdrop-blur-xl sm:w-auto lg:bottom-24 ${
            isLightInk ? 'text-white' : 'text-slate-900'
          }`}
          style={{
            background: environment.surfaceBg,
            border: `1px solid ${environment.surfaceBorder}`,
            boxShadow: environment.surfaceShadow,
          }}
        >
          <span className="min-w-0 leading-snug sm:max-w-md">
            {statusNotice.kind === 'switch-error'
              ? `Could not load weather for ${statusNotice.city.name}. Keeping ${committed.city.name}.`
              : statusNotice.message}
          </span>
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (statusNotice.kind === 'location-error') {
                  handleRequestCurrentLocation();
                } else if (statusNotice.city.id === committed.city.id) {
                  handleRefreshLive();
                } else {
                  requestCitySwitch(statusNotice.city);
                }
              }}
              className="inline-flex min-h-[32px] shrink-0 items-center gap-1 font-semibold underline underline-offset-4 hover:opacity-80 lg:min-h-0"
            >
              <RefreshCw size={12} aria-hidden="true" />
              Retry
            </button>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              aria-label="Dismiss weather notice"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded opacity-70 hover:opacity-100 lg:h-auto lg:w-auto"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom control rail: Live weather vs visual-only Atmosphere Preview & °C/°F unit */}
      <AtmosphereBar
        env={environment}
        activePreviewId={previewPreset?.id ?? null}
        unit={unit}
        isLoading={isRefreshing}
        onSelectLive={() => setPreviewPreset(null)}
        onSelectPreview={(preset) => setPreviewPreset(preset)}
        onToggleUnit={handleToggleUnit}
        onRefreshLive={handleRefreshLive}
      />
    </div>
  );
}
