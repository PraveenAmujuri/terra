import { useEffect, useRef } from 'react';
import type {
  CityProfile,
  GeocodingSuggestion,
  SavedCityEntry,
} from '../features/cities/cityMetadata';
import { CURATED_CITIES, getPrimaryNavCities } from '../features/cities/cityRegistry';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';
import { CitySearch } from './CitySearch';

interface HeaderProps {
  activeCity: CityProfile;
  env: EnvironmentProfile;
  favourites: SavedCityEntry[];
  recentCities: SavedCityEntry[];
  isLocatingCurrent?: boolean;
  onSelectCuratedCity: (city: CityProfile) => void;
  onSelectSuggestion: (suggestion: GeocodingSuggestion) => void;
  onSelectSavedCity: (entry: SavedCityEntry) => void;
  onSelectCurrentLocation: (city: CityProfile) => void;
  onRequestCurrentLocation: () => void;
  onToggleFavouriteCity: (city: CityProfile) => void;
}

export function Header({
  activeCity,
  env,
  favourites,
  recentCities,
  isLocatingCurrent = false,
  onSelectCuratedCity,
  onSelectSuggestion,
  onSelectSavedCity,
  onSelectCurrentLocation,
  onRequestCurrentLocation,
  onToggleFavouriteCity,
}: HeaderProps) {
  const isLightInk = env.inkTone === 'light';
  const navCities = getPrimaryNavCities();
  const isCurrentLocationActive = Boolean(activeCity.isCurrentLocation);
  const mobileNavRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const activeBtn = mobileNavRef.current?.querySelector<HTMLButtonElement>('[aria-current="page"]');
    activeBtn?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }, [activeCity.id, isCurrentLocationActive]);

  return (
    <header
      className={`pointer-events-none relative flex w-full flex-col pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-1 sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))] md:py-4 lg:px-12 ${
        isLightInk ? 'text-white' : 'text-slate-900'
      }`}
      style={{ zIndex: 40 }}
    >
      <div className="flex w-full items-center justify-between gap-4 md:gap-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectCuratedCity(CURATED_CITIES[0])}
          className="pointer-events-auto flex min-h-[44px] shrink-0 items-center transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 md:min-h-0"
          aria-label="Terra — return to London"
        >
          <span className="terra-wordmark" aria-hidden="true" />
        </button>

        {/* Zone 2: Clean uncrowded primary city navigation links (desktop & tablet landscape) */}
        <nav
          aria-label="Featured miniature cities"
          className="pointer-events-auto hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navCities.map((city) => {
            const isActive = !isCurrentLocationActive && activeCity.id === city.id;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => onSelectCuratedCity(city)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  isActive ? 'opacity-100 font-semibold' : 'opacity-65 hover:opacity-100'
                }`}
              >
                {city.name}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute right-0 bottom-0 left-0 h-[1.5px] ${
                      isLightInk ? 'bg-white' : 'bg-slate-900'
                    }`}
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onRequestCurrentLocation}
            disabled={isLocatingCurrent}
            aria-current={isCurrentLocationActive ? 'page' : undefined}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 ${
              isCurrentLocationActive
                ? 'opacity-100 font-semibold'
                : isLocatingCurrent
                  ? 'opacity-45 cursor-wait'
                  : 'opacity-65 hover:opacity-100'
            }`}
          >
            Current Location
            {isCurrentLocationActive && (
              <span
                aria-hidden="true"
                className={`absolute right-0 bottom-0 left-0 h-[1.5px] ${
                  isLightInk ? 'bg-white' : 'bg-slate-900'
                }`}
              />
            )}
          </button>
        </nav>

        {/* Zone 3: City Discovery & Search primary action */}
        <div className="pointer-events-auto">
          <CitySearch
            activeCity={activeCity}
            env={env}
            favourites={favourites}
            recentCities={recentCities}
            onSelectCuratedCity={onSelectCuratedCity}
            onSelectSuggestion={onSelectSuggestion}
            onSelectSavedCity={onSelectSavedCity}
            onSelectCurrentLocation={onSelectCurrentLocation}
            onToggleFavouriteCity={onToggleFavouriteCity}
          />
        </div>
      </div>

      {/* Compact horizontally scrollable city navigation for mobile viewports */}
      <nav
        ref={mobileNavRef}
        aria-label="Mobile city navigation"
        className={`terra-rail pointer-events-auto mt-2.5 flex items-center gap-5 overflow-x-auto border-b pb-1 text-[13px] font-medium snap-x md:hidden ${
          isLightInk ? 'border-white/12' : 'border-slate-900/10'
        }`}
      >
        {navCities.map((city) => {
          const isActive = !isCurrentLocationActive && activeCity.id === city.id;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectCuratedCity(city)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isActive ? 'opacity-100 font-semibold' : 'opacity-65 active:opacity-100'
              }`}
            >
              {city.name}
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0 left-0 h-[1.5px] ${
                    isLightInk ? 'bg-white' : 'bg-slate-900'
                  }`}
                />
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onRequestCurrentLocation}
          disabled={isLocatingCurrent}
          aria-current={isCurrentLocationActive ? 'page' : undefined}
          className={`relative flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap pr-2 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isCurrentLocationActive
              ? 'opacity-100 font-semibold'
              : isLocatingCurrent
                ? 'opacity-45 cursor-wait'
                : 'opacity-65 active:opacity-100'
          }`}
        >
          Current Location
          {isCurrentLocationActive && (
            <span
              aria-hidden="true"
              className={`absolute right-0 bottom-0 left-0 h-[1.5px] ${
                isLightInk ? 'bg-white' : 'bg-slate-900'
              }`}
            />
          )}
        </button>
      </nav>
    </header>
  );
}
