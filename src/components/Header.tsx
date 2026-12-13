import type { CityProfile, GeocodingSuggestion } from '../features/cities/cityMetadata';
import { CURATED_CITIES } from '../features/cities/cityRegistry';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';
import { CitySearch } from './CitySearch';

interface HeaderProps {
  activeCity: CityProfile;
  env: EnvironmentProfile;
  onSelectCuratedCity: (city: CityProfile) => void;
  onSelectSuggestion: (suggestion: GeocodingSuggestion) => void;
}

export function Header({
  activeCity,
  env,
  onSelectCuratedCity,
  onSelectSuggestion,
}: HeaderProps) {
  const isLightInk = env.inkTone === 'light';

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
        className="font-display text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label="Terra — return to London"
      >
        Terra
      </button>

      {/* Zone 2: Curated city quick navigation links */}
      <nav
        aria-label="Curated miniature cities"
        className="hidden md:flex items-center gap-7 text-sm font-medium"
      >
        {CURATED_CITIES.map((city) => {
          const isActive = activeCity.id === city.id;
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
      </nav>

      {/* Zone 3: City search primary action */}
      <CitySearch env={env} onSelectSuggestion={onSelectSuggestion} />
    </header>
  );
}
