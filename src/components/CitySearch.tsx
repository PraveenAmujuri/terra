import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import type { GeocodingSuggestion } from '../features/cities/cityMetadata';
import { getCuratedSuggestions, searchCities } from '../features/cities/citySearch';
import type { EnvironmentProfile } from '../features/weather/environmentMapper';

interface CitySearchProps {
  env: EnvironmentProfile;
  onSelectSuggestion: (suggestion: GeocodingSuggestion) => void;
}

export function CitySearch({ env, onSelectSuggestion }: CitySearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingSuggestion[]>(() => getCuratedSuggestions(''));
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isLightInk = env.inkTone === 'light';

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(getCuratedSuggestions(trimmed));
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
        const items = await searchCities(trimmed, controller.signal);
        setResults(items);
        setActiveIndex(0);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchError('Could not reach Open-Meteo geocoding. Showing curated cities.');
          setResults(getCuratedSuggestions(trimmed));
        }
      } finally {
        setIsSearching(false);
      }
    }, 240);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  const handleOpen = () => {
    setIsOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleSelect = (item: GeocodingSuggestion) => {
    onSelectSuggestion(item);
    setQuery('');
    setIsOpen(false);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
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
      handleSelect(results[activeIndex]);
    }
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      {!isOpen ? (
        <button
          type="button"
          onClick={handleOpen}
          className={`flex h-10 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isLightInk
              ? 'border-white/20 bg-white/10 text-white hover:bg-white/18 focus-visible:outline-white'
              : 'border-slate-900/15 bg-white/55 text-slate-900 hover:bg-white/80 focus-visible:outline-slate-900'
          }`}
          aria-label="Search any city worldwide"
        >
          <Search size={15} strokeWidth={2} aria-hidden="true" />
          <span className="hidden sm:inline">Search city</span>
        </button>
      ) : (
        <div
          className={`flex h-10 w-[min(78vw,310px)] items-center gap-2 rounded-lg border px-3 backdrop-blur-md transition-colors ${
            isLightInk
              ? 'border-white/25 bg-slate-950/75 text-white'
              : 'border-slate-900/20 bg-white/88 text-slate-900'
          }`}
        >
          <Search size={15} className="shrink-0 opacity-65" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search any city..."
            aria-label="City search query"
            className="w-full bg-transparent text-sm outline-none placeholder:opacity-55"
          />
          {isSearching ? (
            <Loader2 size={15} className="shrink-0 animate-spin opacity-70" aria-hidden="true" />
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIsOpen(false);
              }}
              aria-label="Close city search"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded opacity-70 hover:opacity-100"
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {isOpen && (
        <div
          role="listbox"
          aria-label="City suggestions"
          className={`absolute right-0 mt-2 w-[min(86vw,340px)] overflow-hidden rounded-xl border shadow-xl backdrop-blur-xl ${
            isLightInk
              ? 'border-white/18 bg-slate-950/90 text-slate-100'
              : 'border-slate-900/12 bg-white/94 text-slate-900'
          }`}
          style={{ zIndex: 60 }}
        >
          {searchError && (
            <div className="border-b border-current/10 px-3.5 py-2 text-xs opacity-75">
              {searchError}
            </div>
          )}

          {results.length === 0 && !isSearching ? (
            <div className="px-4 py-5 text-center text-sm opacity-70">
              No matching locations found for “{query}”.
            </div>
          ) : (
            <ul className="max-h-72 overflow-y-auto py-1.5">
              {results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <li key={`${item.id}-${idx}`} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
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
                      <span className="shrink-0 text-xs opacity-60">
                        {item.curatedCityId ? 'Diorama' : 'Regional'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="border-t border-current/10 px-3.5 py-2 text-[11px] opacity-55">
            Geocoding & live weather by Open-Meteo
          </div>
        </div>
      )}
    </div>
  );
}
