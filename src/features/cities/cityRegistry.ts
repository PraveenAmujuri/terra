import type { CityProfile, GeocodingSuggestion } from './cityMetadata';

const LONDON_DIORAMA = '/src/assets/images/london_diorama_1797110349270.jpg';
const BENGALURU_DIORAMA = '/src/assets/images/bengaluru_diorama_1797110350995.jpg';
const PARIS_DIORAMA = '/src/assets/images/paris_diorama_1797110352146.jpg';
const TOKYO_DIORAMA = '/src/assets/images/tokyo_diorama_1797110357134.jpg';
const GENERIC_DIORAMA = '/src/assets/images/generic_city_diorama_1797110355777.jpg';

export const CURATED_CITIES: CityProfile[] = [
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    region: 'Greater London',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    isCurated: true,
    isGenericFallback: false,
    landmarks: [
      'Big Ben & Houses of Parliament',
      'Tower Bridge',
      'London Eye',
      'The Shard',
      "St Paul's Cathedral",
      'River Thames',
    ],
    artwork: {
      dioramaUrl: LONDON_DIORAMA,
      latticeSkyCutoffY: 0.34,
      waterPolygons: [
        [
          { x: 0.19, y: 0.56 },
          { x: 0.54, y: 0.37 },
          { x: 0.63, y: 0.42 },
          { x: 0.34, y: 0.65 },
        ],
      ],
      vegetationZones: [
        { x: 0.08, y: 0.41, w: 0.17, h: 0.13 },
        { x: 0.39, y: 0.62, w: 0.17, h: 0.12 },
        { x: 0.66, y: 0.54, w: 0.11, h: 0.08 },
      ],
      illuminationHotspots: [
        { id: 'big-ben', label: 'Elizabeth Tower', x: 0.555, y: 0.27, radius: 0.045, color: '#FFD678', intensity: 1.0, pulse: true },
        { id: 'parliament', label: 'Houses of Parliament', x: 0.35, y: 0.38, radius: 0.11, color: '#FFB85C', intensity: 0.85 },
        { id: 'tower-bridge-w', label: 'Tower Bridge West', x: 0.33, y: 0.50, radius: 0.06, color: '#FFE09A', intensity: 0.9 },
        { id: 'tower-bridge-e', label: 'Tower Bridge East', x: 0.39, y: 0.54, radius: 0.06, color: '#FFE09A', intensity: 0.9 },
        { id: 'london-eye', label: 'London Eye', x: 0.53, y: 0.53, radius: 0.085, color: '#9BD5FF', intensity: 0.72, pulse: true },
        { id: 'shard', label: 'The Shard', x: 0.66, y: 0.44, radius: 0.075, color: '#B8DCFF', intensity: 0.75 },
        { id: 'st-pauls', label: "St Paul's Cathedral", x: 0.76, y: 0.41, radius: 0.085, color: '#FFDFA0', intensity: 0.85 },
        { id: 'southbank', label: 'Southbank Townhouses', x: 0.62, y: 0.63, radius: 0.09, color: '#FFBA66', intensity: 0.7 },
        { id: 'city-rows', label: 'City Blocks', x: 0.76, y: 0.51, radius: 0.085, color: '#FFBE6B', intensity: 0.68 },
      ],
      wetRoadZones: [
        { x: 0.18, y: 0.46, w: 0.12, h: 0.035, angle: 31 },
        { x: 0.55, y: 0.36, w: 0.12, h: 0.035, angle: 30 },
        { x: 0.44, y: 0.59, w: 0.16, h: 0.032, angle: -29 },
      ],
    },
  },
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    country: 'India',
    region: 'Karnataka',
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 'Asia/Kolkata',
    isCurated: true,
    isGenericFallback: false,
    landmarks: [
      'Vidhana Soudha',
      'Bangalore Palace',
      'Cubbon Park',
      'Lalbagh Glasshouse',
      'Namma Metro Viaduct',
    ],
    artwork: {
      dioramaUrl: BENGALURU_DIORAMA,
      latticeSkyCutoffY: 0.25,
      waterPolygons: [
        // Reflective rain-slicked plazas and conservatory pool surfaces
        [
          { x: 0.36, y: 0.46 },
          { x: 0.51, y: 0.39 },
          { x: 0.57, y: 0.44 },
          { x: 0.42, y: 0.52 },
        ],
        [
          { x: 0.24, y: 0.58 },
          { x: 0.41, y: 0.50 },
          { x: 0.47, y: 0.55 },
          { x: 0.31, y: 0.64 },
        ],
      ],
      vegetationZones: [
        { x: 0.35, y: 0.54, w: 0.34, h: 0.24 },
        { x: 0.06, y: 0.42, w: 0.22, h: 0.21 },
        { x: 0.46, y: 0.36, w: 0.12, h: 0.12 },
      ],
      illuminationHotspots: [
        { id: 'vidhana-dome', label: 'Vidhana Soudha', x: 0.31, y: 0.41, radius: 0.11, color: '#FFD26A', intensity: 1.0 },
        { id: 'bangalore-palace', label: 'Bangalore Palace', x: 0.51, y: 0.29, radius: 0.095, color: '#FFBD66', intensity: 0.85 },
        { id: 'metro-train', label: 'Namma Metro', x: 0.53, y: 0.50, radius: 0.09, color: '#FFE8B0', intensity: 0.82, pulse: true },
        { id: 'lalbagh', label: 'Lalbagh Glasshouse', x: 0.78, y: 0.52, radius: 0.10, color: '#FFE08A', intensity: 0.92 },
        { id: 'tower-north', label: 'UB City Tower', x: 0.68, y: 0.31, radius: 0.075, color: '#B4DCFF', intensity: 0.8 },
        { id: 'tower-east', label: 'Tech High-rise', x: 0.77, y: 0.38, radius: 0.075, color: '#A8D4FF', intensity: 0.78 },
        { id: 'cubbon-lamps', label: 'Cubbon Park Walk', x: 0.50, y: 0.68, radius: 0.08, color: '#FFB85C', intensity: 0.68 },
      ],
      wetRoadZones: [
        { x: 0.25, y: 0.55, w: 0.34, h: 0.045, angle: -29 },
        { x: 0.55, y: 0.56, w: 0.22, h: 0.04, angle: 31 },
      ],
    },
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    region: 'Île-de-France',
    latitude: 48.8566,
    longitude: 2.3522,
    timezone: 'Europe/Paris',
    isCurated: true,
    isGenericFallback: false,
    landmarks: [
      'Eiffel Tower',
      'River Seine',
      'Notre-Dame Cathedral',
      'Louvre Pyramid',
      'Arc de Triomphe',
      'Sacré-Cœur Basilica',
    ],
    artwork: {
      dioramaUrl: PARIS_DIORAMA,
      latticeSkyCutoffY: 0.44,
      waterPolygons: [
        [
          { x: 0.34, y: 0.46 },
          { x: 0.42, y: 0.42 },
          { x: 0.49, y: 0.47 },
          { x: 0.41, y: 0.52 },
        ],
        [
          { x: 0.48, y: 0.54 },
          { x: 0.55, y: 0.50 },
          { x: 0.73, y: 0.58 },
          { x: 0.77, y: 0.47 },
          { x: 0.78, y: 0.57 },
          { x: 0.68, y: 0.68 },
        ],
        [
          { x: 0.71, y: 0.72 },
          { x: 0.81, y: 0.66 },
          { x: 0.89, y: 0.74 },
          { x: 0.79, y: 0.82 },
        ],
      ],
      vegetationZones: [
        { x: 0.10, y: 0.47, w: 0.27, h: 0.14 },
        { x: 0.60, y: 0.24, w: 0.30, h: 0.18 },
        { x: 0.66, y: 0.70, w: 0.12, h: 0.13 },
      ],
      illuminationHotspots: [
        { id: 'eiffel', label: 'Eiffel Tower', x: 0.25, y: 0.37, radius: 0.11, color: '#FFD97A', intensity: 1.0, pulse: true },
        { id: 'notre-dame', label: 'Notre-Dame', x: 0.57, y: 0.42, radius: 0.095, color: '#FFC978', intensity: 0.88 },
        { id: 'sacre-coeur', label: 'Sacré-Cœur', x: 0.78, y: 0.26, radius: 0.09, color: '#FFE8B8', intensity: 0.9 },
        { id: 'louvre', label: 'Louvre Pyramid', x: 0.39, y: 0.63, radius: 0.075, color: '#FFD470', intensity: 0.95 },
        { id: 'arc', label: 'Arc de Triomphe', x: 0.52, y: 0.73, radius: 0.08, color: '#FFD082', intensity: 0.88 },
        { id: 'haussmann-w', label: 'Left Bank Boulevards', x: 0.24, y: 0.71, radius: 0.10, color: '#FFB85C', intensity: 0.74 },
        { id: 'haussmann-e', label: 'Marais Quarter', x: 0.89, y: 0.57, radius: 0.09, color: '#FFB85C', intensity: 0.72 },
        { id: 'haussmann-s', label: 'Champs-Élysées', x: 0.49, y: 0.87, radius: 0.085, color: '#FFBC66', intensity: 0.74 },
      ],
      wetRoadZones: [
        { x: 0.33, y: 0.70, w: 0.20, h: 0.04, angle: 31 },
        { x: 0.60, y: 0.69, w: 0.20, h: 0.038, angle: -29 },
      ],
    },
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    region: 'Kantō',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
    isCurated: true,
    isGenericFallback: false,
    landmarks: [
      'Tokyo Tower',
      'Shibuya Crossing',
      'Shinjuku Skyline',
      'Senso-ji Pagoda',
      'Shinkansen Viaduct',
      'Sumida Canal',
    ],
    artwork: {
      dioramaUrl: TOKYO_DIORAMA,
      latticeSkyCutoffY: 0.45,
      waterPolygons: [
        [
          { x: 0.04, y: 0.61 },
          { x: 0.14, y: 0.58 },
          { x: 0.30, y: 0.69 },
          { x: 0.21, y: 0.76 },
        ],
      ],
      vegetationZones: [
        { x: 0.24, y: 0.67, w: 0.27, h: 0.17 },
        { x: 0.46, y: 0.61, w: 0.21, h: 0.12 },
      ],
      illuminationHotspots: [
        { id: 'tokyo-tower', label: 'Tokyo Tower', x: 0.30, y: 0.38, radius: 0.11, color: '#FF9A52', intensity: 1.0, pulse: true },
        { id: 'shibuya', label: 'Shibuya Crossing', x: 0.52, y: 0.51, radius: 0.11, color: '#9ED8FF', intensity: 0.85 },
        { id: 'shinjuku', label: 'Shinjuku Towers', x: 0.52, y: 0.25, radius: 0.10, color: '#B4DCFF', intensity: 0.82 },
        { id: 'commercial-e', label: 'Ginza District', x: 0.72, y: 0.53, radius: 0.10, color: '#FFD07A', intensity: 0.82 },
        { id: 'sensoji', label: 'Senso-ji Temple', x: 0.44, y: 0.71, radius: 0.08, color: '#FFB85C', intensity: 0.9 },
        { id: 'pagoda', label: 'Five-Story Pagoda', x: 0.56, y: 0.66, radius: 0.075, color: '#FFC266', intensity: 0.88 },
        { id: 'shinkansen', label: 'Shinkansen Express', x: 0.79, y: 0.64, radius: 0.085, color: '#E0F2FF', intensity: 0.85, pulse: true },
      ],
      wetRoadZones: [
        { x: 0.41, y: 0.55, w: 0.24, h: 0.05, angle: 28 },
        { x: 0.44, y: 0.54, w: 0.22, h: 0.048, angle: -29 },
      ],
    },
  },
];

export const GENERIC_ARTWORK_CONFIG = {
  dioramaUrl: GENERIC_DIORAMA,
  latticeSkyCutoffY: 0.2,
  waterPolygons: [
    [
      { x: 0.13, y: 0.52 },
      { x: 0.19, y: 0.49 },
      { x: 0.65, y: 0.77 },
      { x: 0.58, y: 0.83 },
    ],
  ],
  vegetationZones: [
    { x: 0.35, y: 0.41, w: 0.26, h: 0.18 },
  ],
  illuminationHotspots: [
    { id: 'towers-n', label: 'Central Towers', x: 0.49, y: 0.28, radius: 0.11, color: '#B4D9FF', intensity: 0.82 },
    { id: 'civic', label: 'Civic Hall', x: 0.66, y: 0.37, radius: 0.09, color: '#FFD485', intensity: 0.85 },
    { id: 'tower-e', label: 'East Office', x: 0.79, y: 0.45, radius: 0.085, color: '#B4D9FF', intensity: 0.78 },
    { id: 'quarter', label: 'Old Quarter', x: 0.66, y: 0.59, radius: 0.11, color: '#FFB85C', intensity: 0.82 },
    { id: 'waterfront', label: 'Waterfront Houses', x: 0.27, y: 0.66, radius: 0.095, color: '#FFBE6B', intensity: 0.76 },
  ],
  wetRoadZones: [
    { x: 0.22, y: 0.49, w: 0.25, h: 0.038, angle: -30 },
    { x: 0.52, y: 0.45, w: 0.24, h: 0.038, angle: 30 },
  ],
};

export function getCuratedCityById(id: string): CityProfile | undefined {
  return CURATED_CITIES.find((c) => c.id === id);
}

export function findCuratedMatch(name: string, country?: string): CityProfile | undefined {
  const normalizedName = name.trim().toLowerCase();
  const normalizedCountry = country?.trim().toLowerCase() ?? '';
  return CURATED_CITIES.find((city) => {
    const cityMatch =
      city.name.toLowerCase() === normalizedName ||
      (city.id === 'bengaluru' && (normalizedName === 'bangalore' || normalizedName === 'bengaluru'));
    if (!cityMatch) return false;
    if (!normalizedCountry) return true;
    return city.country.toLowerCase().includes(normalizedCountry) || normalizedCountry.includes(city.country.toLowerCase());
  });
}

export function buildCityFromSuggestion(suggestion: GeocodingSuggestion): CityProfile {
  if (suggestion.curatedCityId) {
    const curated = getCuratedCityById(suggestion.curatedCityId);
    if (curated) return curated;
  }

  const matched = findCuratedMatch(suggestion.name, suggestion.country);
  if (matched) return matched;

  return {
    id: `geo-${suggestion.id}`,
    name: suggestion.name,
    country: suggestion.country,
    region: suggestion.admin1,
    latitude: suggestion.latitude,
    longitude: suggestion.longitude,
    timezone: suggestion.timezone || 'UTC',
    isCurated: false,
    isGenericFallback: true,
    landmarks: ['Regional Riverfront Diorama'],
    artwork: GENERIC_ARTWORK_CONFIG,
  };
}
