export interface Point2D {
  x: number;
  y: number;
}

export interface NormalizedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface IlluminationHotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity: number;
  pulse?: boolean;
}

export interface WetRoadZone {
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
}

export interface CityArtworkConfig {
  /** Generated 3D miniature diorama asset path */
  dioramaUrl: string;
  /** Optional coordinated transparent layers for future multi-layer packs */
  layers?: {
    waterMaskUrl?: string;
    vegetationLayerUrl?: string;
    nightLightsUrl?: string;
  };
  /** Polygon regions (normalized 0..1) matching real water surfaces in the diorama */
  waterPolygons: Point2D[][];
  /** Normalized regions matching tree canopies and parks */
  vegetationZones: NormalizedRect[];
  /** Normalized hotspots for night window and landmark illumination */
  illuminationHotspots: IlluminationHotspot[];
  /** Normalized road strips for wet specular sheen during rain */
  wetRoadZones: WetRoadZone[];
  /** Upper sky cutoff (0..1) where lattice structures (e.g., Eiffel/Tokyo Tower) may have interior sky holes */
  latticeSkyCutoffY?: number;
}

export interface CityProfile {
  id: string;
  name: string;
  country: string;
  region?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  isCurated: boolean;
  isGenericFallback: boolean;
  landmarks: string[];
  artwork: CityArtworkConfig;
}

export interface GeocodingSuggestion {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  curatedCityId?: string;
}
