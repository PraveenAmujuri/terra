import type { CityProfile, GeocodingSuggestion, SavedCityEntry } from './cityMetadata';
import { getRegionalAsset, resolveRegionalCategory } from './regionalFallback';

const LONDON_DIORAMA = '/src/assets/images/london_diorama_1797110349270.jpg';
const BENGALURU_DIORAMA = '/src/assets/images/bengaluru_diorama_1797110350995.jpg';
const PARIS_DIORAMA = '/assets/aistudio/Untitled_6958446b.png';
const TOKYO_DIORAMA = '/src/assets/images/tokyo_diorama_1797110357134.jpg';
const VISAKHAPATNAM_DIORAMA = '/src/assets/images/visakhapatnam_diorama_1797162258289.jpg';
const MUMBAI_DIORAMA = '/src/assets/images/mumbai_diorama_1797162259079.jpg';
const DELHI_DIORAMA = '/src/assets/images/delhi_diorama_1797162260499.jpg';
const JAIPUR_DIORAMA = '/src/assets/images/jaipur_diorama_1797162261220.jpg';

/** Primary 4 links displayed in the clean uncrowded top navigation bar */
export const PRIMARY_NAV_CITY_IDS = ['london', 'bengaluru', 'paris', 'tokyo'] as const;

export const CURATED_CITIES: CityProfile[] = [
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    countryCode: 'GB',
    region: 'Greater London',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    isCurated: true,
    isGenericFallback: false,
    artworkKind: 'dedicated-landmark',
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
      artworkKind: 'dedicated-landmark',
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
    countryCode: 'IN',
    region: 'Karnataka',
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 'Asia/Kolkata',
    isCurated: true,
    isGenericFallback: false,
    artworkKind: 'dedicated-landmark',
    landmarks: [
      'Vidhana Soudha',
      'Bangalore Palace',
      'Cubbon Park',
      'Lalbagh Glasshouse',
      'Namma Metro Viaduct',
    ],
    artwork: {
      dioramaUrl: BENGALURU_DIORAMA,
      artworkKind: 'dedicated-landmark',
      latticeSkyCutoffY: 0.25,
      waterPolygons: [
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
    countryCode: 'FR',
    region: 'Île-de-France',
    latitude: 48.8566,
    longitude: 2.3522,
    timezone: 'Europe/Paris',
    isCurated: true,
    isGenericFallback: false,
    artworkKind: 'dedicated-landmark',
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
      artworkKind: 'dedicated-landmark',
      latticeSkyCutoffY: 0.42,
      waterPolygons: [
        [
          { x: 0.30, y: 0.46 },
          { x: 0.37, y: 0.41 },
          { x: 0.41, y: 0.44 },
          { x: 0.33, y: 0.49 },
        ],
        [
          { x: 0.35, y: 0.50 },
          { x: 0.40, y: 0.47 },
          { x: 0.50, y: 0.53 },
          { x: 0.45, y: 0.56 },
        ],
        [
          { x: 0.48, y: 0.58 },
          { x: 0.55, y: 0.54 },
          { x: 0.68, y: 0.60 },
          { x: 0.71, y: 0.49 },
          { x: 0.74, y: 0.56 },
          { x: 0.67, y: 0.66 },
        ],
        [
          { x: 0.68, y: 0.69 },
          { x: 0.76, y: 0.63 },
          { x: 0.83, y: 0.69 },
          { x: 0.74, y: 0.77 },
        ],
      ],
      vegetationZones: [
        { x: 0.14, y: 0.45, w: 0.24, h: 0.14 },
        { x: 0.58, y: 0.27, w: 0.28, h: 0.17 },
        { x: 0.61, y: 0.68, w: 0.12, h: 0.13 },
      ],
      illuminationHotspots: [
        { id: 'eiffel', label: 'Eiffel Tower', x: 0.27, y: 0.37, radius: 0.11, color: '#FFD97A', intensity: 1.0, pulse: true },
        { id: 'notre-dame', label: 'Notre-Dame', x: 0.54, y: 0.42, radius: 0.095, color: '#FFC978', intensity: 0.88 },
        { id: 'sacre-coeur', label: 'Sacré-Cœur', x: 0.72, y: 0.27, radius: 0.09, color: '#FFE8B8', intensity: 0.9 },
        { id: 'louvre', label: 'Louvre Pyramid', x: 0.39, y: 0.60, radius: 0.075, color: '#FFD470', intensity: 0.95 },
        { id: 'arc', label: 'Arc de Triomphe', x: 0.50, y: 0.67, radius: 0.08, color: '#FFD082', intensity: 0.88 },
        { id: 'haussmann-w', label: 'Left Bank Boulevards', x: 0.21, y: 0.67, radius: 0.10, color: '#FFB85C', intensity: 0.74 },
        { id: 'haussmann-e', label: 'Marais Quarter', x: 0.85, y: 0.53, radius: 0.09, color: '#FFB85C', intensity: 0.72 },
        { id: 'haussmann-s', label: 'Champs-Élysées', x: 0.48, y: 0.81, radius: 0.085, color: '#FFBC66', intensity: 0.74 },
      ],
      wetRoadZones: [
        { x: 0.33, y: 0.68, w: 0.18, h: 0.038, angle: 31 },
        { x: 0.56, y: 0.67, w: 0.19, h: 0.038, angle: -29 },
      ],
    },
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    region: 'Kantō',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
    isCurated: true,
    isGenericFallback: false,
    artworkKind: 'dedicated-landmark',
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
      artworkKind: 'dedicated-landmark',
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
  {
    id: 'visakhapatnam',
    name: 'Visakhapatnam',
    country: 'India',
    countryCode: 'IN',
    region: 'Andhra Pradesh',
    latitude: 17.6868,
    longitude: 83.2185,
    timezone: 'Asia/Kolkata',
    isCurated: true,
    isGenericFallback: false,
    artworkKind: 'dedicated-landmark',
    landmarks: [
      'RK Beach & Bay of Bengal',
      'Kailasagiri Hills',
      "Dolphin's Nose Lighthouse",
      'Visakhapatnam Port',
      'Beach Road Promenade',
    ],
    artwork: {
      dioramaUrl: VISAKHAPATNAM_DIORAMA,
      artworkKind: 'dedicated-landmark',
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
        { id: 'vizag-lighthouse', label: "Dolphin's Nose Lighthouse", x: 0.505, y: 0.23, radius: 0.055, color: '#FFF0A8', intensity: 1.0, pulse: true },
        { id: 'vizag-port', label: 'Visakhapatnam Port', x: 0.68, y: 0.43, radius: 0.095, color: '#FFB85C', intensity: 0.88 },
        { id: 'vizag-towers', label: 'Coastal Residences', x: 0.44, y: 0.46, radius: 0.12, color: '#FFE09E', intensity: 0.82 },
        { id: 'vizag-beach-rd', label: 'Beach Road Lamps', x: 0.38, y: 0.58, radius: 0.10, color: '#FFC870', intensity: 0.78 },
        { id: 'vizag-villas', label: 'Submarine Pavilion & Villas', x: 0.64, y: 0.61, radius: 0.095, color: '#FFD488', intensity: 0.8 },
      ],
      wetRoadZones: [{ x: 0.28, y: 0.55, w: 0.30, h: 0.036, angle: 30 }],
    },
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    country: 'India',
    countryCode: 'IN',
    region: 'Maharashtra',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    isCurated: true,
    isGenericFallback: false,
    artworkKind: 'dedicated-landmark',
    landmarks: [
      'Gateway of India',
      'Marine Drive',
      'Taj Mahal Palace',
      'Bandra-Worli Sea Link',
      'Mumbai Skyline',
    ],
    artwork: {
      dioramaUrl: MUMBAI_DIORAMA,
      artworkKind: 'dedicated-landmark',
      latticeSkyCutoffY: 0.32,
      waterPolygons: [
        [
          { x: 0.04, y: 0.59 },
          { x: 0.13, y: 0.56 },
          { x: 0.39, y: 0.70 },
          { x: 0.62, y: 0.77 },
          { x: 0.50, y: 0.87 },
        ],
        [
          { x: 0.71, y: 0.47 },
          { x: 0.94, y: 0.59 },
          { x: 0.82, y: 0.66 },
          { x: 0.74, y: 0.54 },
        ],
      ],
      vegetationZones: [{ x: 0.15, y: 0.50, w: 0.21, h: 0.11 }],
      illuminationHotspots: [
        { id: 'mumbai-gateway', label: 'Gateway of India', x: 0.48, y: 0.71, radius: 0.09, color: '#FFD275', intensity: 1.0 },
        { id: 'mumbai-taj', label: 'Taj Mahal Palace', x: 0.44, y: 0.56, radius: 0.11, color: '#FFC46B', intensity: 0.96 },
        { id: 'mumbai-marine', label: 'Marine Drive Necklace', x: 0.26, y: 0.59, radius: 0.11, color: '#FFD988', intensity: 0.9, pulse: true },
        { id: 'mumbai-skyline', label: 'Coastal Skyline', x: 0.53, y: 0.35, radius: 0.13, color: '#B2DAFF', intensity: 0.86 },
        { id: 'mumbai-sealink', label: 'Bandra-Worli Sea Link', x: 0.78, y: 0.47, radius: 0.09, color: '#CBE6FF', intensity: 0.84, pulse: true },
        { id: 'mumbai-colaba', label: 'Colaba Quarter', x: 0.67, y: 0.65, radius: 0.10, color: '#FFBE66', intensity: 0.78 },
      ],
      wetRoadZones: [
        { x: 0.20, y: 0.59, w: 0.24, h: 0.036, angle: 30 },
        { x: 0.54, y: 0.67, w: 0.18, h: 0.036, angle: 30 },
      ],
    },
  },
  {
    id: 'delhi',
    name: 'Delhi',
    country: 'India',
    countryCode: 'IN',
    region: 'National Capital Territory',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    isCurated: true,
    isGenericFallback: false,
    artworkKind: 'dedicated-landmark',
    landmarks: [
      'India Gate',
      'Red Fort (Lal Qila)',
      'Qutub Minar',
      'Lotus Temple',
      'Kartavya Path',
    ],
    artwork: {
      dioramaUrl: DELHI_DIORAMA,
      artworkKind: 'dedicated-landmark',
      latticeSkyCutoffY: 0.25,
      waterPolygons: [
        [
          { x: 0.37, y: 0.49 },
          { x: 0.40, y: 0.48 },
          { x: 0.51, y: 0.55 },
          { x: 0.48, y: 0.57 },
        ],
        [
          { x: 0.54, y: 0.59 },
          { x: 0.57, y: 0.58 },
          { x: 0.68, y: 0.65 },
          { x: 0.65, y: 0.67 },
        ],
        [
          { x: 0.70, y: 0.58 },
          { x: 0.78, y: 0.54 },
          { x: 0.91, y: 0.61 },
          { x: 0.85, y: 0.65 },
        ],
      ],
      vegetationZones: [
        { x: 0.39, y: 0.29, w: 0.21, h: 0.13 },
        { x: 0.34, y: 0.46, w: 0.34, h: 0.22 },
        { x: 0.34, y: 0.67, w: 0.32, h: 0.17 },
      ],
      illuminationHotspots: [
        { id: 'delhi-indiagate', label: 'India Gate', x: 0.29, y: 0.39, radius: 0.095, color: '#FFD47A', intensity: 1.0, pulse: true },
        { id: 'delhi-redfort', label: 'Red Fort', x: 0.70, y: 0.45, radius: 0.12, color: '#FFA85C', intensity: 0.94 },
        { id: 'delhi-qutub', label: 'Qutub Minar', x: 0.505, y: 0.30, radius: 0.075, color: '#FFD07A', intensity: 0.92 },
        { id: 'delhi-lotus', label: 'Lotus Temple', x: 0.51, y: 0.72, radius: 0.095, color: '#EBF4FF', intensity: 0.95 },
        { id: 'delhi-lutyens', label: 'Lutyens Colonnades', x: 0.22, y: 0.54, radius: 0.11, color: '#FFC878', intensity: 0.78 },
      ],
      wetRoadZones: [
        { x: 0.36, y: 0.48, w: 0.34, h: 0.035, angle: 31 },
        { x: 0.32, y: 0.60, w: 0.24, h: 0.035, angle: -29 },
      ],
    },
  },
  {
    id: 'jaipur',
    name: 'Jaipur',
    country: 'India',
    countryCode: 'IN',
    region: 'Rajasthan',
    latitude: 26.9124,
    longitude: 75.7873,
    timezone: 'Asia/Kolkata',
    isCurated: true,
    isGenericFallback: false,
    artworkKind: 'dedicated-landmark',
    landmarks: [
      'Hawa Mahal',
      'City Palace',
      'Amber Fort',
      'Jantar Mantar',
      'Jal Mahal',
    ],
    artwork: {
      dioramaUrl: JAIPUR_DIORAMA,
      artworkKind: 'dedicated-landmark',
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
        { id: 'jaipur-hawa', label: 'Hawa Mahal', x: 0.22, y: 0.40, radius: 0.11, color: '#FFAE78', intensity: 1.0, pulse: true },
        { id: 'jaipur-citypalace', label: 'City Palace', x: 0.52, y: 0.46, radius: 0.13, color: '#FFC670', intensity: 0.94 },
        { id: 'jaipur-amber', label: 'Amber Fort', x: 0.82, y: 0.41, radius: 0.11, color: '#FFD275', intensity: 0.92 },
        { id: 'jaipur-jalmahal', label: 'Jal Mahal', x: 0.53, y: 0.71, radius: 0.085, color: '#FFE094', intensity: 0.94 },
        { id: 'jaipur-bazaar', label: 'Pink City Bazaars', x: 0.29, y: 0.60, radius: 0.11, color: '#FFB86C', intensity: 0.8 },
      ],
      wetRoadZones: [
        { x: 0.18, y: 0.58, w: 0.28, h: 0.038, angle: 31 },
        { x: 0.42, y: 0.54, w: 0.26, h: 0.036, angle: -29 },
      ],
    },
  },
];

const CURATED_ALIASES: Record<string, string[]> = {
  london: ['london'],
  bengaluru: ['bengaluru', 'bangalore'],
  paris: ['paris'],
  tokyo: ['tokyo'],
  visakhapatnam: ['visakhapatnam', 'vizag', 'vishakhapatnam'],
  mumbai: ['mumbai', 'bombay'],
  delhi: ['delhi', 'new delhi'],
  jaipur: ['jaipur'],
};

export function getPrimaryNavCities(): CityProfile[] {
  return PRIMARY_NAV_CITY_IDS.map((id) => getCuratedCityById(id)).filter(
    (c): c is CityProfile => Boolean(c)
  );
}

export function getCuratedCityById(id: string): CityProfile | undefined {
  return CURATED_CITIES.find((c) => c.id === id);
}

export function findCuratedMatch(name: string, country?: string): CityProfile | undefined {
  const normalizedName = name.trim().toLowerCase();
  const normalizedCountry = country?.trim().toLowerCase() ?? '';
  return CURATED_CITIES.find((city) => {
    const aliases = CURATED_ALIASES[city.id] ?? [city.name.toLowerCase()];
    const cityMatch = aliases.includes(normalizedName);
    if (!cityMatch) return false;
    if (!normalizedCountry) return true;
    return (
      city.country.toLowerCase().includes(normalizedCountry) ||
      normalizedCountry.includes(city.country.toLowerCase())
    );
  });
}

export function findCuratedNearCoordinates(
  latitude: number,
  longitude: number,
  maxDegrees = 0.35
): CityProfile | undefined {
  for (const city of CURATED_CITIES) {
    const dLat = Math.abs(city.latitude - latitude);
    const dLon = Math.abs(city.longitude - longitude);
    if (dLat <= maxDegrees && dLon <= maxDegrees) {
      return city;
    }
  }
  return undefined;
}

export function buildCityFromSuggestion(suggestion: GeocodingSuggestion): CityProfile {
  if (suggestion.curatedCityId) {
    const curated = getCuratedCityById(suggestion.curatedCityId);
    if (curated) return curated;
  }

  const matched = findCuratedMatch(suggestion.name, suggestion.country);
  if (matched) return matched;

  const regionalCategory =
    suggestion.regionalCategory ??
    resolveRegionalCategory({
      name: suggestion.name,
      country: suggestion.country,
      countryCode: suggestion.countryCode,
      region: suggestion.admin1,
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
    });
  const regionalAsset = getRegionalAsset(regionalCategory);

  return {
    id: `geo-${suggestion.id}`,
    name: suggestion.name,
    country: suggestion.country,
    countryCode: suggestion.countryCode,
    region: suggestion.admin1,
    latitude: suggestion.latitude,
    longitude: suggestion.longitude,
    timezone: suggestion.timezone || 'UTC',
    isCurated: false,
    isGenericFallback: true,
    artworkKind: 'regional-fallback',
    regionalCategory,
    landmarks: [regionalAsset.label],
    artwork: regionalAsset.artwork,
  };
}

export function buildCityFromSavedEntry(entry: SavedCityEntry): CityProfile {
  if (entry.curatedCityId) {
    const curated = getCuratedCityById(entry.curatedCityId);
    if (curated) return curated;
  }
  return buildCityFromSuggestion({
    id: entry.id.replace(/^geo-/, ''),
    name: entry.name,
    country: entry.country,
    countryCode: entry.countryCode,
    admin1: entry.region,
    latitude: entry.latitude,
    longitude: entry.longitude,
    timezone: entry.timezone,
    curatedCityId: entry.curatedCityId,
  });
}

export function buildCityFromCurrentLocation(params: {
  name: string;
  country: string;
  countryCode?: string;
  region?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}): CityProfile {
  // Check if user's current coordinates are inside a curated city
  const matchedByName = findCuratedMatch(params.name, params.country);
  const matchedByCoords = findCuratedNearCoordinates(params.latitude, params.longitude, 0.35);
  const matched = matchedByName ?? matchedByCoords;

  if (matched) {
    return {
      ...matched,
      // Always fetch weather using the user's exact resolved coordinates
      latitude: params.latitude,
      longitude: params.longitude,
      isCurrentLocation: true,
    };
  }

  const regionalCategory = resolveRegionalCategory({
    name: params.name,
    country: params.country,
    countryCode: params.countryCode,
    region: params.region,
    latitude: params.latitude,
    longitude: params.longitude,
  });
  const regionalAsset = getRegionalAsset(regionalCategory);

  return {
    id: `loc-${params.latitude.toFixed(3)}-${params.longitude.toFixed(3)}`,
    name: params.name,
    country: params.country,
    countryCode: params.countryCode,
    region: params.region,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    isCurated: false,
    isGenericFallback: true,
    artworkKind: 'regional-fallback',
    regionalCategory,
    isCurrentLocation: true,
    landmarks: [regionalAsset.label],
    artwork: regionalAsset.artwork,
  };
}
