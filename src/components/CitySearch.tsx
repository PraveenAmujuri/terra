import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Clock, Loader2, MapPin, Navigation, Search, Star, X } from 'lucide-react';
import type {
  CityProfile,
  GeocodingSuggestion,
  SavedCityEntry,
} from '../features/cities/cityMetadata';
import { CURATED_CITIES } from '../features/cities/cityRegistry';
import {
  getCuratedSuggestions,
  resolveBrowserCurrentLocation,
  searchCities,
} from '../features/cities/citySearch';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';

interface CitySearchProps {
  activeCity: CityProfile;
  env: EnvironmentProfile;
  favourites: SavedCityEntry[];
  recentCities: SavedCityEntry[];
  onSelectCuratedCity: (city: CityProfile) => void;
  onSelectSuggestion: (suggestion: GeocodingSuggestion) => void;
  onSelectSavedCity: (entry: SavedCityEntry) => void;
  onSelectCurrentLocation: (city: CityProfile) => void;
  onToggleFavouriteCity: (city: CityProfile) => void;
}

export function CitySearch({
  activeCity,
  env,
  favourites,
  recentCities,
  onSelectCuratedCity,
  onSelectSuggestion,
  onSelectSavedCity,
  onSelectCurrentLocation,
  onToggleFavouriteCity,
}: CitySearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingSuggestion[]>(() => getCuratedSuggestions(''));
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [anchorPos, setAnchorPos] = useState<{ top: number; right: number } | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const portalRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isLightInk = env.inkTone === 'light';
  const trimmedQuery = query.trim();
  const isQueryMode = trimmedQuery.length >= 1;
  const favouriteIds = new Set(favourites.map((f) => f.id));

  const syncAnchorPosition = useCallback(() => {
    const el = containerRef.current ?? triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setAnchorPos({
      top: Math.max(8, rect.top),
      right: Math.max(12, window.innerWidth - rect.right),
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    syncAnchorPosition();
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        portalRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('resize', syncAnchorPosition);
    window.addEventListener('scroll', syncAnchorPosition, true);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('resize', syncAnchorPosition);
      window.removeEventListener('scroll', syncAnchorPosition, true);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, syncAnchorPosition]);

  useEffect(() => {
    if (!isOpen) return;

    if (trimmedQuery.length < 2) {
      setResults(getCuratedSuggestions(trimmedQuery));
      setSearchError(null);
      setIsSearching(false);
      setActiveIndex(0);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const items = await searchCities(trimmedQuery, controller.signal);
        setResults(items);
        setActiveIndex(0);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchError('Search temporarily unavailable. Showing featured cities.');
          setResults(getCuratedSuggestions(trimmedQuery));
        }
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery, isOpen]);

  const handleOpen = () => {
    syncAnchorPosition();
    setIsOpen(true);
    setLocationError(null);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleClose = () => {
    setQuery('');
    setLocationError(null);
    setIsOpen(false);
  };

  const handleSelectSuggestion = (item: GeocodingSuggestion) => {
    onSelectSuggestion(item);
    handleClose();
  };

  const handleSelectCurated = (city: CityProfile) => {
    onSelectCuratedCity(city);
    handleClose();
  };

  const handleSelectSaved = (entry: SavedCityEntry) => {
    onSelectSavedCity(entry);
    handleClose();
  };

  const handleUseCurrentLocation = async () => {
    setIsLocating(true);
    setLocationError(null);
    try {
      const city = await resolveBrowserCurrentLocation();
      onSelectCurrentLocation(city);
      handleClose();
    } catch (err) {
      setLocationError((err as Error).message || 'Could not resolve your current location.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isQueryMode) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelectSuggestion(results[activeIndex]);
    }
  };

  const searchOverlay =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div className="fixed inset-0 z-[100] pointer-events-none">
            {/* Subtle click-away scrim (visible tint + blur on mobile, light click-away on desktop) */}
            <div
              aria-hidden="true"
              onClick={handleClose}
              className="pointer-events-auto fixed inset-0 bg-slate-950/35 backdrop-blur-[3px] sm:bg-transparent sm:backdrop-blur-none"
            />

            <div
              ref={portalRef}
              className="pointer-events-auto fixed inset-x-3 top-[calc(env(safe-area-inset-top,0px)+10px)] z-10 sm:inset-x-auto sm:w-[min(90vw,380px)]"
              style={
                anchorPos && typeof window !== 'undefined' && window.innerWidth >= 640
                  ? { top: anchorPos.top, right: anchorPos.right }
                  : undefined
              }
            >
              <div
                className={`glass-menu relative flex h-11 w-full items-center gap-2 rounded-2xl px-3.5 transition-colors sm:ml-auto sm:h-10 sm:w-[min(78vw,340px)] sm:rounded-xl sm:px-3 ${
                  isLightInk ? 'text-white' : 'text-slate-900'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`glass-menu-backdrop ${
                    isLightInk ? 'glass-menu-backdrop-dark' : 'glass-menu-backdrop-light'
                  }`}
                />
                <Search
                  size={16}
                  className="relative z-10 shrink-0 opacity-70 sm:h-[15px] sm:w-[15px]"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  type="search"
                  enterKeyHint="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Search any city worldwide..."
                  aria-label="City search query"
                  className="relative z-10 w-full bg-transparent text-base outline-none placeholder:opacity-60 sm:text-sm"
                />
                {isSearching ? (
                  <Loader2
                    size={16}
                    className="relative z-10 shrink-0 animate-spin opacity-70"
                    aria-hidden="true"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close city search"
                    className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg opacity-75 hover:opacity-100 sm:h-6 sm:w-6 sm:rounded"
                  >
                    <X size={16} className="sm:h-3.5 sm:w-3.5" />
                  </button>
                )}
              </div>

              <div
                className={`glass-menu relative mt-2 w-full rounded-[20px] ${
                  isLightInk ? 'text-white' : 'text-slate-900'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`glass-menu-backdrop ${
                    isLightInk ? 'glass-menu-backdrop-dark' : 'glass-menu-backdrop-light'
                  }`}
                />
                <div className="relative z-10 overflow-hidden rounded-[inherit]">
                  {/* Current Location explicit trigger */}
                  <div className="border-b border-current/10 p-2">
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      disabled={isLocating}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors sm:min-h-0 sm:text-xs ${
                  isLightInk ? 'hover:bg-white/10' : 'hover:bg-slate-900/6'
                }`}
              >
                <span className="flex items-center gap-2">
                  {isLocating ? (
                    <Loader2 size={15} className="animate-spin opacity-75" aria-hidden="true" />
                  ) : (
                    <Navigation size={15} className="opacity-75" aria-hidden="true" />
                  )}
                  <span>{isLocating ? 'Finding your location…' : 'Use current location'}</span>
                </span>
                <span className="text-xs opacity-55 sm:text-[11px]">Nearby</span>
              </button>
              {locationError && (
                <p className="mt-1 px-2.5 pb-1 text-xs text-amber-500 sm:text-[11px] dark:text-amber-300">
                  {locationError}
                </p>
              )}
            </div>

          {isQueryMode ? (
            /* Live search results mode */
            <div role="listbox" aria-label="City search results">
              {searchError && (
                <div className="border-b border-current/10 px-3.5 py-2 text-xs opacity-75">
                  {searchError}
                </div>
              )}

              {results.length === 0 && !isSearching ? (
                <div className="px-4 py-6 text-center text-sm opacity-70">
                  No matching locations found for “{trimmedQuery}”.
                </div>
              ) : (
                <ul className="terra-scroll max-h-[min(60dvh,320px)] overflow-y-auto py-1.5 sm:max-h-80">
                  {results.map((item, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <li key={`${item.id}-${idx}`} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          onClick={() => handleSelectSuggestion(item)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`flex min-h-[48px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors sm:min-h-0 ${
                            isSelected
                              ? isLightInk
                                ? 'bg-white/12'
                                : 'bg-slate-900/7'
                              : ''
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-sm font-medium">
                              <MapPin size={13} className="shrink-0 opacity-60" aria-hidden="true" />
                              <span className="truncate">{item.name}</span>
                            </div>
                            <div className="mt-0.5 truncate pl-5 text-xs opacity-65">
                              {[item.admin1, item.country].filter(Boolean).join(', ')}
                            </div>
                          </div>
                          <span className="shrink-0 text-[11px] opacity-60">
                            {item.curatedCityId
                              ? 'Featured'
                              : item.regionalLabel ?? 'Regional view'}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : (
            /* Discovery mode: Favourites, Recently Viewed, and all 8 Curated Dioramas */
            <div className="terra-scroll max-h-[min(65dvh,440px)] overflow-y-auto divide-y divide-current/10 sm:max-h-[68vh]">
              {favourites.length > 0 && (
                <div className="p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold opacity-60">
                    <Star size={12} aria-hidden="true" />
                    <span>Favourites</span>
                  </div>
                  <ul className="space-y-1">
                    {favourites.map((entry) => (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectSaved(entry)}
                          className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors sm:min-h-0 sm:py-1.5 sm:text-xs ${
                            activeCity.id === entry.id
                              ? isLightInk
                                ? 'bg-white/14 font-semibold'
                                : 'bg-slate-900/10 font-semibold'
                              : isLightInk
                                ? 'hover:bg-white/8'
                                : 'hover:bg-slate-900/5'
                          }`}
                        >
                          <span className="truncate font-medium">{entry.name}</span>
                          <span className="shrink-0 truncate text-xs opacity-60 sm:text-[11px]">
                            {entry.country}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {recentCities.length > 0 && (
                <div className="p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold opacity-60">
                    <Clock size={12} aria-hidden="true" />
                    <span>Recently Viewed</span>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 px-1">
                    {recentCities.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => handleSelectSaved(entry)}
                        className="min-h-[36px] text-xs opacity-80 underline-offset-4 transition-opacity hover:underline hover:opacity-100 sm:min-h-0"
                      >
                        {entry.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* All 8 dedicated curated cities neatly organized */}
              <div className="p-3">
                <div className="mb-2 flex items-center justify-between text-[11px] font-semibold opacity-60">
                  <span>Featured Cities</span>
                  <span>{CURATED_CITIES.length} cities</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 min-[360px]:grid-cols-2">
                  {CURATED_CITIES.map((city) => {
                    const isActive = activeCity.id === city.id;
                    const isFav = favouriteIds.has(city.id);
                    return (
                      <div
                        key={city.id}
                        className={`flex min-h-[46px] items-center justify-between rounded-lg px-2.5 py-2 transition-colors sm:min-h-0 ${
                          isActive
                            ? isLightInk
                              ? 'bg-white/14'
                              : 'bg-slate-900/9'
                            : isLightInk
                              ? 'hover:bg-white/8'
                              : 'hover:bg-slate-900/5'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectCurated(city)}
                          className="min-w-0 flex-1 py-0.5 text-left"
                        >
                          <div className="truncate text-xs font-medium">{city.name}</div>
                          <div className="truncate text-[11px] opacity-60">{city.country}</div>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavouriteCity(city);
                          }}
                          aria-label={
                            isFav
                              ? `Remove ${city.name} from favourites`
                              : `Add ${city.name} to favourites`
                          }
                          className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md opacity-65 transition-opacity hover:opacity-100 sm:h-6 sm:w-6 sm:rounded"
                        >
                          <Star
                            size={13}
                            className="sm:h-3 sm:w-3"
                            fill={isFav ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        aria-expanded={isOpen}
        className={`glass-menu glass-menu-surface relative flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-10 sm:min-h-0 sm:min-w-0 sm:px-3.5 ${
          isOpen ? 'opacity-0 pointer-events-none' : ''
        } ${
          isLightInk
            ? 'glass-menu-dark text-white hover:bg-white/14 focus-visible:outline-white'
            : 'glass-menu-light text-slate-900 hover:bg-white/55 focus-visible:outline-slate-900'
        }`}
        aria-label="Search and discover cities worldwide"
      >
        <Search size={15} strokeWidth={2} aria-hidden="true" />
        <span className="hidden min-[360px]:inline sm:hidden">Search</span>
        <span className="hidden sm:inline">Search city</span>
      </button>
      {searchOverlay}
    </div>
  );
}
