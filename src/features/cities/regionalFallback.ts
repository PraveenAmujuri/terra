import type { CityArtworkConfig, RegionalCategory } from './cityMetadata';

const GENERIC_EUROPEAN_DIORAMA = '/src/assets/images/generic_city_diorama_1797110355777.jpg';
const REGIONAL_INDIAN_URBAN_DIORAMA =
  '/src/assets/images/regional_indian_urban_diorama_1797162264813.jpg';
const REGIONAL_TROPICAL_SEASIA_DIORAMA =
  '/src/assets/images/regional_tropical_seasia_diorama_1797162262225.jpg';
const VISAKHAPATNAM_COASTAL_SCENE =
  '/src/assets/images/visakhapatnam_diorama_1797162258289.jpg';
const JAIPUR_HERITAGE_SCENE = '/src/assets/images/jaipur_diorama_1797162261220.jpg';
const TOKYO_JAPANESE_SCENE = '/src/assets/images/tokyo_diorama_1797110357134.jpg';

export interface RegionalAssetSpec {
  category: RegionalCategory;
  label: string;
  shortLabel: string;
  artwork: CityArtworkConfig;
}

export const REGIONAL_ASSETS: Record<RegionalCategory, RegionalAssetSpec> = {
  'indian-urban': {
    category: 'indian-urban',
    label: 'Indian Urban Regional View',
    shortLabel: 'Indian urban',
    artwork: {
      dioramaUrl: REGIONAL_INDIAN_URBAN_DIORAMA,
      artworkKind: 'regional-fallback',
      regionalCategory: 'indian-urban',
      regionalLabel: 'Indian Urban Regional View',
      latticeSkyCutoffY: 0.22,
      waterPolygons: [
        [
          { x: 0.44, y: 0.71 },
          { x: 0.51, y: 0.68 },
          { x: 0.57, y: 0.71 },
          { x: 0.51, y: 0.76 },
        ],
      ],
      vegetationZones: [{ x: 0.29, y: 0.59, w: 0.43, h: 0.26 }],
      illuminationHotspots: [
        { id: 'iu-civic', label: 'Civic Hall', x: 0.53, y: 0.43, radius: 0.085, color: '#FFD685', intensity: 0.88 },
        { id: 'iu-towers', label: 'Business District', x: 0.77, y: 0.46, radius: 0.13, color: '#B4DCFF', intensity: 0.86 },
        { id: 'iu-blocks', label: 'Residential Quarter', x: 0.23, y: 0.52, radius: 0.12, color: '#FFC06E', intensity: 0.8 },
        { id: 'iu-flyover', label: 'City Avenue', x: 0.53, y: 0.56, radius: 0.11, color: '#FFE4A8', intensity: 0.78 },
      ],
      wetRoadZones: [
        { x: 0.30, y: 0.46, w: 0.42, h: 0.04, angle: 31 },
        { x: 0.24, y: 0.62, w: 0.24, h: 0.036, angle: -29 },
      ],
    },
  },
  'indian-coastal': {
    category: 'indian-coastal',
    label: 'Indian Coastal Regional View',
    shortLabel: 'Indian coastal',
    artwork: {
      dioramaUrl: VISAKHAPATNAM_COASTAL_SCENE,
      artworkKind: 'regional-fallback',
      regionalCategory: 'indian-coastal',
      regionalLabel: 'Indian Coastal Regional View',
      latticeSkyCutoffY: 0.28,
      waterPolygons: [
        [
          { x: 0.15, y: 0.60 },
          { x: 0.24, y: 0.57 },
          { x: 0.49, y: 0.71 },
          { x: 0.59, y: 0.74 },
          { x: 0.50, y: 0.83 },
        ],
        [
          { x: 0.68, y: 0.46 },
          { x: 0.75, y: 0.42 },
          { x: 0.95, y: 0.54 },
          { x: 0.80, y: 0.63 },
        ],
      ],
      vegetationZones: [
        { x: 0.04, y: 0.42, w: 0.20, h: 0.15 },
        { x: 0.22, y: 0.32, w: 0.18, h: 0.12 },
        { x: 0.39, y: 0.26, w: 0.18, h: 0.12 },
      ],
      illuminationHotspots: [
        { id: 'ic-light', label: 'Headland Beacon', x: 0.505, y: 0.23, radius: 0.055, color: '#FFF0A8', intensity: 1.0, pulse: true },
        { id: 'ic-port', label: 'Harbor Docks', x: 0.68, y: 0.43, radius: 0.09, color: '#FFB85C', intensity: 0.86 },
        { id: 'ic-blocks', label: 'Coastal Towers', x: 0.44, y: 0.46, radius: 0.12, color: '#FFE09E', intensity: 0.82 },
        { id: 'ic-promenade', label: 'Beach Promenade', x: 0.38, y: 0.58, radius: 0.10, color: '#FFC870', intensity: 0.76 },
      ],
      wetRoadZones: [{ x: 0.28, y: 0.55, w: 0.30, h: 0.036, angle: 30 }],
    },
  },
  'indian-heritage': {
    category: 'indian-heritage',
    label: 'Indian Heritage & Desert Regional View',
    shortLabel: 'Indian heritage',
    artwork: {
      dioramaUrl: JAIPUR_HERITAGE_SCENE,
      artworkKind: 'regional-fallback',
      regionalCategory: 'indian-heritage',
      regionalLabel: 'Indian Heritage & Desert Regional View',
      latticeSkyCutoffY: 0.24,
      waterPolygons: [
        [
          { x: 0.41, y: 0.71 },
          { x: 0.53, y: 0.64 },
          { x: 0.66, y: 0.71 },
          { x: 0.53, y: 0.79 },
        ],
      ],
      vegetationZones: [
        { x: 0.33, y: 0.22, w: 0.29, h: 0.15 },
        { x: 0.55, y: 0.55, w: 0.28, h: 0.16 },
      ],
      illuminationHotspots: [
        { id: 'ih-palace', label: 'Sandstone Facade', x: 0.22, y: 0.40, radius: 0.11, color: '#FFAE78', intensity: 1.0 },
        { id: 'ih-court', label: 'Heritage Courtyard', x: 0.52, y: 0.46, radius: 0.13, color: '#FFC670', intensity: 0.94 },
        { id: 'ih-fort', label: 'Hilltop Fort', x: 0.82, y: 0.41, radius: 0.11, color: '#FFD275', intensity: 0.92 },
        { id: 'ih-lake', label: 'Water Pavilion', x: 0.53, y: 0.71, radius: 0.085, color: '#FFE094', intensity: 0.94 },
      ],
      wetRoadZones: [
        { x: 0.18, y: 0.58, w: 0.28, h: 0.038, angle: 31 },
        { x: 0.42, y: 0.54, w: 0.26, h: 0.036, angle: -29 },
      ],
    },
  },
  japanese: {
    category: 'japanese',
    label: 'Japanese Regional View',
    shortLabel: 'Japanese',
    artwork: {
      dioramaUrl: TOKYO_JAPANESE_SCENE,
      artworkKind: 'regional-fallback',
      regionalCategory: 'japanese',
      regionalLabel: 'Japanese Regional View',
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
        { id: 'jp-tower', label: 'Lattice Tower', x: 0.30, y: 0.38, radius: 0.11, color: '#FF9A52', intensity: 1.0, pulse: true },
        { id: 'jp-cross', label: 'Urban Crossing', x: 0.52, y: 0.51, radius: 0.11, color: '#9ED8FF', intensity: 0.85 },
        { id: 'jp-towers', label: 'Skyline', x: 0.52, y: 0.25, radius: 0.10, color: '#B4DCFF', intensity: 0.82 },
        { id: 'jp-temple', label: 'Temple Garden', x: 0.44, y: 0.71, radius: 0.08, color: '#FFB85C', intensity: 0.9 },
      ],
      wetRoadZones: [
        { x: 0.41, y: 0.55, w: 0.24, h: 0.05, angle: 28 },
        { x: 0.44, y: 0.54, w: 0.22, h: 0.048, angle: -29 },
      ],
    },
  },
  'european-historic': {
    category: 'european-historic',
    label: 'European Historic Regional View',
    shortLabel: 'European historic',
    artwork: {
      dioramaUrl: GENERIC_EUROPEAN_DIORAMA,
      artworkKind: 'regional-fallback',
      regionalCategory: 'european-historic',
      regionalLabel: 'European Historic Regional View',
      latticeSkyCutoffY: 0.2,
      waterPolygons: [
        [
          { x: 0.13, y: 0.52 },
          { x: 0.19, y: 0.49 },
          { x: 0.65, y: 0.77 },
          { x: 0.58, y: 0.83 },
        ],
      ],
      vegetationZones: [{ x: 0.35, y: 0.41, w: 0.26, h: 0.18 }],
      illuminationHotspots: [
        { id: 'eu-towers', label: 'Central Towers', x: 0.49, y: 0.28, radius: 0.11, color: '#B4D9FF', intensity: 0.82 },
        { id: 'eu-civic', label: 'Civic Hall', x: 0.66, y: 0.37, radius: 0.09, color: '#FFD485', intensity: 0.85 },
        { id: 'eu-quarter', label: 'Old Quarter', x: 0.66, y: 0.59, radius: 0.11, color: '#FFB85C', intensity: 0.82 },
        { id: 'eu-waterfront', label: 'Waterfront Houses', x: 0.27, y: 0.66, radius: 0.095, color: '#FFBE6B', intensity: 0.76 },
      ],
      wetRoadZones: [
        { x: 0.22, y: 0.49, w: 0.25, h: 0.038, angle: -30 },
        { x: 0.52, y: 0.45, w: 0.24, h: 0.038, angle: 30 },
      ],
    },
  },
  'tropical-southeast-asian': {
    category: 'tropical-southeast-asian',
    label: 'Tropical & Southeast Asian Regional View',
    shortLabel: 'Tropical / SE Asian',
    artwork: {
      dioramaUrl: REGIONAL_TROPICAL_SEASIA_DIORAMA,
      artworkKind: 'regional-fallback',
      regionalCategory: 'tropical-southeast-asian',
      regionalLabel: 'Tropical & Southeast Asian Regional View',
      latticeSkyCutoffY: 0.24,
      waterPolygons: [
        [
          { x: 0.14, y: 0.52 },
          { x: 0.20, y: 0.50 },
          { x: 0.40, y: 0.63 },
          { x: 0.32, y: 0.70 },
        ],
        [
          { x: 0.36, y: 0.79 },
          { x: 0.47, y: 0.68 },
          { x: 0.65, y: 0.78 },
          { x: 0.50, y: 0.88 },
        ],
      ],
      vegetationZones: [
        { x: 0.04, y: 0.42, w: 0.38, h: 0.22 },
        { x: 0.46, y: 0.16, w: 0.44, h: 0.28 },
      ],
      illuminationHotspots: [
        { id: 'ts-north', label: 'Sky-Garden Towers', x: 0.54, y: 0.24, radius: 0.11, color: '#B4E0FF', intensity: 0.85 },
        { id: 'ts-east', label: 'Tropical High-rise', x: 0.83, y: 0.42, radius: 0.11, color: '#B4E0FF', intensity: 0.82 },
        { id: 'ts-shops', label: 'Shophouse Row', x: 0.52, y: 0.42, radius: 0.11, color: '#FFC870', intensity: 0.88 },
        { id: 'ts-pavilion', label: 'Timber Courtyard', x: 0.68, y: 0.56, radius: 0.10, color: '#FFB85C', intensity: 0.9 },
        { id: 'ts-waterfront', label: 'Canal Promenade', x: 0.59, y: 0.67, radius: 0.10, color: '#FFD080', intensity: 0.84 },
      ],
      wetRoadZones: [{ x: 0.35, y: 0.51, w: 0.28, h: 0.036, angle: 30 }],
    },
  },
  'international-urban': {
    category: 'international-urban',
    label: 'Cosmopolitan Regional View',
    shortLabel: 'Regional urban',
    artwork: {
      dioramaUrl: GENERIC_EUROPEAN_DIORAMA,
      artworkKind: 'regional-fallback',
      regionalCategory: 'international-urban',
      regionalLabel: 'Cosmopolitan Regional View',
      latticeSkyCutoffY: 0.2,
      waterPolygons: [
        [
          { x: 0.13, y: 0.52 },
          { x: 0.19, y: 0.49 },
          { x: 0.65, y: 0.77 },
          { x: 0.58, y: 0.83 },
        ],
      ],
      vegetationZones: [{ x: 0.35, y: 0.41, w: 0.26, h: 0.18 }],
      illuminationHotspots: [
        { id: 'int-towers', label: 'Central Towers', x: 0.49, y: 0.28, radius: 0.11, color: '#B4D9FF', intensity: 0.82 },
        { id: 'int-civic', label: 'Civic Hall', x: 0.66, y: 0.37, radius: 0.09, color: '#FFD485', intensity: 0.85 },
        { id: 'int-quarter', label: 'Old Quarter', x: 0.66, y: 0.59, radius: 0.11, color: '#FFB85C', intensity: 0.82 },
      ],
      wetRoadZones: [
        { x: 0.22, y: 0.49, w: 0.25, h: 0.038, angle: -30 },
        { x: 0.52, y: 0.45, w: 0.24, h: 0.038, angle: 30 },
      ],
    },
  },
};

const EUROPEAN_CODES = new Set([
  'GB', 'UK', 'FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'LU', 'CH', 'AT', 'CZ', 'PL',
  'HU', 'GR', 'SE', 'NO', 'DK', 'FI', 'IE', 'IS', 'HR', 'SI', 'SK', 'RO', 'BG', 'RS',
  'UA', 'EE', 'LV', 'LT', 'MT', 'CY', 'BA', 'ME', 'MK', 'AL', 'MD', 'MC', 'AD', 'LI',
]);

const TROPICAL_SEASIA_CODES = new Set([
  'TH', 'VN', 'SG', 'MY', 'ID', 'PH', 'KH', 'LA', 'MM', 'BN', 'TL',
  'LK', 'MV', 'BD', 'TW', 'HK', 'MO',
  'CR', 'PA', 'CU', 'JM', 'DO', 'PR', 'BS', 'BB', 'TT', 'LC', 'FJ', 'MU', 'SC', 'PF', 'WS',
]);

const INDIAN_COASTAL_STATES = new Set([
  'goa',
  'kerala',
  'puducherry',
  'pondicherry',
  'andaman and nicobar',
  'andaman and nicobar islands',
  'lakshadweep',
  'daman and diu',
]);

const INDIAN_COASTAL_CITIES = new Set([
  'chennai', 'madras', 'kochi', 'cochin', 'thiruvananthapuram', 'trivandrum',
  'mangaluru', 'mangalore', 'udupi', 'karwar', 'panaji', 'panjim', 'margao', 'vasco da gama',
  'kozhikode', 'calicut', 'kannur', 'kollam', 'alappuzha', 'alleppey', 'thrissur',
  'puducherry', 'pondicherry', 'kanyakumari', 'thoothukudi', 'tuticorin', 'rameswaram',
  'kakinada', 'machilipatnam', 'nellore', 'ongole', 'srikakulam', 'puri', 'gopalpur', 'paradip',
  'digha', 'haldia', 'surat', 'porbandar', 'veraval', 'dwarka', 'bhavnagar', 'jamnagar',
  'ratnagiri', 'alibag', 'navi mumbai', 'thane', 'vasai', 'port blair', 'kavaratti', 'diu', 'daman',
]);

const INDIAN_HERITAGE_STATES = new Set(['rajasthan']);

const INDIAN_HERITAGE_CITIES = new Set([
  'udaipur', 'jodhpur', 'jaisalmer', 'bikaner', 'ajmer', 'pushkar', 'kota', 'alwar',
  'mount abu', 'chittorgarh', 'bundi', 'bharatpur', 'agra', 'varanasi', 'benares',
  'mathura', 'vrindavan', 'ayodhya', 'lucknow', 'khajuraho', 'gwalior', 'orchha', 'ujjain',
  'bhuj', 'kutch', 'amritsar', 'hampi', 'mysuru', 'mysore', 'madurai', 'thanjavur',
  'aurangabad', 'chhatrapati sambhajinagar', 'bikaner', 'sikar', 'pali', 'barmer',
]);

export function resolveRegionalCategory(location: {
  name: string;
  country?: string;
  countryCode?: string;
  region?: string;
  latitude: number;
  longitude: number;
}): RegionalCategory {
  const name = location.name.trim().toLowerCase();
  const country = (location.country ?? '').trim().toLowerCase();
  const code = (location.countryCode ?? '').trim().toUpperCase();
  const region = (location.region ?? '').trim().toLowerCase();

  // 1. India (coastal -> heritage/desert -> urban)
  if (code === 'IN' || country === 'india') {
    if (INDIAN_COASTAL_STATES.has(region) || INDIAN_COASTAL_CITIES.has(name)) {
      return 'indian-coastal';
    }
    if (INDIAN_HERITAGE_STATES.has(region) || INDIAN_HERITAGE_CITIES.has(name)) {
      return 'indian-heritage';
    }
    return 'indian-urban';
  }

  // 2. Japan
  if (code === 'JP' || country === 'japan') {
    return 'japanese';
  }

  // 3. European Historic
  if (
    EUROPEAN_CODES.has(code) ||
    [
      'united kingdom', 'france', 'germany', 'italy', 'spain', 'portugal',
      'netherlands', 'belgium', 'switzerland', 'austria', 'czechia', 'czech republic',
      'poland', 'hungary', 'greece', 'sweden', 'norway', 'denmark', 'finland',
      'ireland', 'iceland', 'croatia', 'romania', 'bulgaria', 'scotland',
    ].includes(country)
  ) {
    return 'european-historic';
  }

  // 4. Tropical / Southeast Asian
  if (
    TROPICAL_SEASIA_CODES.has(code) ||
    [
      'thailand', 'vietnam', 'singapore', 'malaysia', 'indonesia', 'philippines',
      'cambodia', 'laos', 'myanmar', 'brunei', 'sri lanka', 'maldives', 'bangladesh',
      'taiwan', 'hong kong', 'costa rica', 'panama', 'jamaica', 'cuba', 'fiji', 'mauritius',
    ].includes(country)
  ) {
    return 'tropical-southeast-asian';
  }

  // Latitude fallback for tropical islands & coastal SE Asia / Pacific
  if (Math.abs(location.latitude) <= 21 && location.longitude >= 68 && location.longitude <= 165) {
    return 'tropical-southeast-asian';
  }

  // Default cosmopolitan fallback
  return 'international-urban';
}

export function getRegionalAsset(category: RegionalCategory): RegionalAssetSpec {
  return REGIONAL_ASSETS[category] ?? REGIONAL_ASSETS['international-urban'];
}
