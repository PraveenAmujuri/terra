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

  return (
    <header
      className={`relative flex w-full items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-12 ${
        isLightInk ? 'text-white' : 'text-slate-900'
      }`}
      style={{ zIndex: 40 }}
    >
      {/* Zone 1: Single-line brand wordmark */}
      <button
        type="button"
        onClick={() => onSelectCuratedCity(CURATED_CITIES[0])}
        className="flex shrink-0 items-center transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label="Terra — return to London"
      >
        <span className="terra-wordmark" aria-hidden="true" />
      </button>

      {/* Zone 2: Clean uncrowded primary city navigation links */}
      <nav
        aria-label="Featured miniature cities"
        className="hidden md:flex items-center gap-7 text-sm font-medium"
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
    </header>
  );
}
