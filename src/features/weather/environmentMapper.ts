import type { CurrentWeather, WeatherCategory } from './weatherTypes';

export type InkTone = 'dark' | 'light';

export interface EnvironmentProfile {
  category: WeatherCategory;
  isDay: boolean;
  inkTone: InkTone;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  horizonGlow: string;
  surfaceBg: string;
  surfaceBorder: string;
  surfaceShadow: string;
  accentColor: string;
  /** CSS filter applied smoothly to the miniature city diorama */
  cityFilter: string;
  /** Ambient cast shadow underneath the floating miniature island */
  islandShadow: string;
  /** Cloud visual configuration */
  cloudCount: number;
  cloudOpacity: number;
  cloudSpeedMultiplier: number;
  cloudTint: string;
  cloudHighlight: string;
  /** Sunbeams & stars */
  sunrayOpacity: number;
  starOpacity: number;
  /** Precipitation intensities (0..1) */
  rainIntensity: number;
  snowIntensity: number;
  /** Horizontal wind slant (-1..1, scaled by wind speed) */
  windForce: number;
  /** Fog & mist veil opacity (0..1) */
  fogOpacity: number;
  fogTint: string;
  /** Storm lightning eligibility */
  lightningEnabled: boolean;
  /** Living city layer intensities (0..1) */
  waterTurbulence: number;
  waterSplashRate: number;
  vegetationSway: number;
  roadWetness: number;
  nightIllumination: number;
}

export function mapWeatherToEnvironment(current: CurrentWeather): EnvironmentProfile {
  const { category, isDay, windSpeedKmh } = current;
  const windNorm = Math.min(1, Math.max(0.12, windSpeedKmh / 48));

  // NIGHT PROFILES
  if (!isDay) {
    if (category === 'thunderstorm') {
      return {
        category,
        isDay: false,
        inkTone: 'light',
        skyTop: '#070C17',
        skyMid: '#101A2C',
        skyBottom: '#1C2940',
        horizonGlow: 'rgba(116, 152, 206, 0.14)',
        surfaceBg: 'rgba(10, 18, 34, 0.36)',
        surfaceBorder: 'rgba(255, 255, 255, 0.18)',
        surfaceShadow: '0 12px 40px rgba(4, 10, 22, 0.24)',
        accentColor: '#9CC4FF',
        cityFilter: 'brightness(0.62) contrast(1.14) saturate(0.76) hue-rotate(-6deg)',
        islandShadow: 'drop-shadow(0 38px 44px rgba(2, 6, 16, 0.82))',
        cloudCount: 7,
        cloudOpacity: 0.78,
        cloudSpeedMultiplier: 1.85,
        cloudTint: 'rgba(15, 24, 42, 0.88)',
        cloudHighlight: 'rgba(84, 108, 146, 0.36)',
        sunrayOpacity: 0,
        starOpacity: 0,
        rainIntensity: 1.0,
        snowIntensity: 0,
        windForce: Math.max(0.72, windNorm),
        fogOpacity: 0.34,
        fogTint: 'rgba(42, 58, 86, 0.45)',
        lightningEnabled: true,
        waterTurbulence: 1.0,
        waterSplashRate: 1.0,
        vegetationSway: 0.95,
        roadWetness: 0.95,
        nightIllumination: 0.96,
      };
    }

    if (category === 'rain' || category === 'heavy-rain') {
      const heavy = category === 'heavy-rain';
      return {
        category,
        isDay: false,
        inkTone: 'light',
        skyTop: '#0A1220',
        skyMid: '#152236',
        skyBottom: '#22344D',
        horizonGlow: 'rgba(120, 156, 204, 0.14)',
        surfaceBg: 'rgba(12, 22, 38, 0.34)',
        surfaceBorder: 'rgba(255, 255, 255, 0.18)',
        surfaceShadow: '0 12px 40px rgba(4, 10, 22, 0.22)',
        accentColor: '#8FC2FF',
        cityFilter: heavy
          ? 'brightness(0.64) contrast(1.1) saturate(0.78) hue-rotate(-5deg)'
          : 'brightness(0.70) contrast(1.07) saturate(0.84) hue-rotate(-4deg)',
        islandShadow: 'drop-shadow(0 36px 42px rgba(3, 8, 18, 0.76))',
        cloudCount: 6,
        cloudOpacity: 0.68,
        cloudSpeedMultiplier: heavy ? 1.5 : 1.2,
        cloudTint: 'rgba(20, 33, 54, 0.84)',
        cloudHighlight: 'rgba(92, 118, 156, 0.3)',
        sunrayOpacity: 0,
        starOpacity: 0,
        rainIntensity: heavy ? 0.9 : 0.62,
        snowIntensity: 0,
        windForce: Math.max(heavy ? 0.58 : 0.38, windNorm),
        fogOpacity: heavy ? 0.3 : 0.2,
        fogTint: 'rgba(48, 68, 96, 0.38)',
        lightningEnabled: false,
        waterTurbulence: heavy ? 0.9 : 0.65,
        waterSplashRate: heavy ? 0.92 : 0.62,
        vegetationSway: heavy ? 0.8 : 0.55,
        roadWetness: heavy ? 0.92 : 0.75,
        nightIllumination: 0.95,
      };
    }

    if (category === 'snow') {
      return {
        category,
        isDay: false,
        inkTone: 'light',
        skyTop: '#0F1B2E',
        skyMid: '#1D304A',
        skyBottom: '#334C6B',
        horizonGlow: 'rgba(204, 226, 252, 0.18)',
        surfaceBg: 'rgba(15, 27, 46, 0.34)',
        surfaceBorder: 'rgba(255, 255, 255, 0.2)',
        surfaceShadow: '0 12px 40px rgba(6, 12, 26, 0.22)',
        accentColor: '#C2E0FF',
        cityFilter: 'brightness(0.78) contrast(1.04) saturate(0.72) hue-rotate(6deg)',
        islandShadow: 'drop-shadow(0 36px 40px rgba(6, 12, 26, 0.7))',
        cloudCount: 5,
        cloudOpacity: 0.52,
        cloudSpeedMultiplier: 0.78,
        cloudTint: 'rgba(42, 62, 92, 0.72)',
        cloudHighlight: 'rgba(170, 198, 232, 0.3)',
        sunrayOpacity: 0,
        starOpacity: 0.18,
        rainIntensity: 0,
        snowIntensity: 0.78,
        windForce: Math.max(0.28, windNorm * 0.7),
        fogOpacity: 0.22,
        fogTint: 'rgba(164, 192, 224, 0.24)',
        lightningEnabled: false,
        waterTurbulence: 0.35,
        waterSplashRate: 0,
        vegetationSway: 0.36,
        roadWetness: 0.25,
        nightIllumination: 0.96,
      };
    }

    if (category === 'fog') {
      return {
        category,
        isDay: false,
        inkTone: 'light',
        skyTop: '#131D2D',
        skyMid: '#213044',
        skyBottom: '#364961',
        horizonGlow: 'rgba(182, 202, 226, 0.2)',
        surfaceBg: 'rgba(18, 28, 44, 0.35)',
        surfaceBorder: 'rgba(255, 255, 255, 0.19)',
        surfaceShadow: '0 12px 40px rgba(6, 12, 24, 0.22)',
        accentColor: '#B8D0EA',
        cityFilter: 'brightness(0.74) contrast(0.92) saturate(0.72)',
        islandShadow: 'drop-shadow(0 34px 40px rgba(6, 12, 22, 0.65))',
        cloudCount: 4,
        cloudOpacity: 0.48,
        cloudSpeedMultiplier: 0.45,
        cloudTint: 'rgba(54, 70, 92, 0.65)',
        cloudHighlight: 'rgba(148, 168, 194, 0.28)',
        sunrayOpacity: 0,
        starOpacity: 0.08,
        rainIntensity: 0,
        snowIntensity: 0,
        windForce: 0.15,
        fogOpacity: 0.65,
        fogTint: 'rgba(130, 152, 178, 0.42)',
        lightningEnabled: false,
        waterTurbulence: 0.22,
        waterSplashRate: 0,
        vegetationSway: 0.18,
        roadWetness: 0.32,
        nightIllumination: 0.92,
      };
    }

    // Clear / Partly Cloudy / Overcast Night
    const cloudyNight = category === 'overcast' ? 0.6 : category === 'partly-cloudy' ? 0.38 : 0.18;
    return {
      category,
      isDay: false,
      inkTone: 'light',
      skyTop: '#081022',
      skyMid: '#12213F',
      skyBottom: '#1F355C',
      horizonGlow: 'rgba(116, 158, 228, 0.16)',
      surfaceBg: 'rgba(12, 22, 42, 0.34)',
      surfaceBorder: 'rgba(255, 255, 255, 0.18)',
      surfaceShadow: '0 12px 40px rgba(4, 10, 22, 0.24)',
      accentColor: '#FFD786',
      cityFilter: 'brightness(0.72) contrast(1.09) saturate(0.88) hue-rotate(-5deg)',
      islandShadow: 'drop-shadow(0 38px 44px rgba(2, 6, 18, 0.78))',
      cloudCount: category === 'clear' ? 2 : category === 'partly-cloudy' ? 4 : 6,
      cloudOpacity: cloudyNight,
      cloudSpeedMultiplier: 0.72,
      cloudTint: 'rgba(24, 42, 74, 0.76)',
      cloudHighlight: 'rgba(108, 142, 192, 0.26)',
      sunrayOpacity: 0,
      starOpacity: category === 'clear' ? 0.92 : category === 'partly-cloudy' ? 0.55 : 0.12,
      rainIntensity: 0,
      snowIntensity: 0,
      windForce: windNorm * 0.45,
      fogOpacity: category === 'overcast' ? 0.12 : 0.04,
      fogTint: 'rgba(54, 78, 114, 0.24)',
      lightningEnabled: false,
      waterTurbulence: 0.34,
      waterSplashRate: 0,
      vegetationSway: Math.max(0.2, windNorm * 0.45),
      roadWetness: 0.12,
      nightIllumination: 1.0,
    };
  }

  // DAYTIME PROFILES
  switch (category) {
    case 'clear':
      return {
        category,
        isDay: true,
        inkTone: 'dark',
        skyTop: '#96C5F4',
        skyMid: '#C7E2FA',
        skyBottom: '#F5EBDC',
        horizonGlow: 'rgba(255, 226, 168, 0.55)',
        surfaceBg: 'rgba(255, 255, 255, 0.32)',
        surfaceBorder: 'rgba(255, 255, 255, 0.42)',
        surfaceShadow: '0 12px 40px rgba(35, 55, 75, 0.08)',
        accentColor: '#1E5B9A',
        cityFilter: 'brightness(1.04) contrast(1.03) saturate(1.07)',
        islandShadow: 'drop-shadow(0 36px 36px rgba(48, 86, 134, 0.26))',
        cloudCount: 3,
        cloudOpacity: 0.56,
        cloudSpeedMultiplier: 0.65,
        cloudTint: 'rgba(255, 255, 255, 0.88)',
        cloudHighlight: 'rgba(255, 250, 238, 0.95)',
        sunrayOpacity: 0.78,
        starOpacity: 0,
        rainIntensity: 0,
        snowIntensity: 0,
        windForce: windNorm * 0.35,
        fogOpacity: 0,
        fogTint: 'rgba(255, 255, 255, 0)',
        lightningEnabled: false,
        waterTurbulence: 0.36,
        waterSplashRate: 0,
        vegetationSway: Math.max(0.22, windNorm * 0.4),
        roadWetness: 0,
        nightIllumination: 0,
      };

    case 'partly-cloudy':
      return {
        category,
        isDay: true,
        inkTone: 'dark',
        skyTop: '#8FBBE6',
        skyMid: '#C3DBF2',
        skyBottom: '#E9EEF4',
        horizonGlow: 'rgba(255, 238, 206, 0.36)',
        surfaceBg: 'rgba(255, 255, 255, 0.32)',
        surfaceBorder: 'rgba(255, 255, 255, 0.42)',
        surfaceShadow: '0 12px 40px rgba(35, 55, 75, 0.08)',
        accentColor: '#245B92',
        cityFilter: 'brightness(1.01) contrast(1.02) saturate(1.02)',
        islandShadow: 'drop-shadow(0 34px 36px rgba(42, 74, 114, 0.26))',
        cloudCount: 5,
        cloudOpacity: 0.76,
        cloudSpeedMultiplier: 0.88,
        cloudTint: 'rgba(244, 248, 254, 0.9)',
        cloudHighlight: 'rgba(255, 255, 255, 0.96)',
        sunrayOpacity: 0.42,
        starOpacity: 0,
        rainIntensity: 0,
        snowIntensity: 0,
        windForce: windNorm * 0.45,
        fogOpacity: 0.05,
        fogTint: 'rgba(232, 240, 248, 0.25)',
        lightningEnabled: false,
        waterTurbulence: 0.42,
        waterSplashRate: 0,
        vegetationSway: Math.max(0.28, windNorm * 0.5),
        roadWetness: 0,
        nightIllumination: 0,
      };

    case 'overcast':
      return {
        category,
        isDay: true,
        inkTone: 'dark',
        skyTop: '#8C9EB1',
        skyMid: '#B1C0CF',
        skyBottom: '#D2DBE3',
        horizonGlow: 'rgba(218, 228, 238, 0.25)',
        surfaceBg: 'rgba(255, 255, 255, 0.32)',
        surfaceBorder: 'rgba(255, 255, 255, 0.42)',
        surfaceShadow: '0 12px 40px rgba(35, 55, 75, 0.08)',
        accentColor: '#2E5278',
        cityFilter: 'brightness(0.95) contrast(0.98) saturate(0.88)',
        islandShadow: 'drop-shadow(0 32px 34px rgba(34, 48, 66, 0.28))',
        cloudCount: 7,
        cloudOpacity: 0.86,
        cloudSpeedMultiplier: 0.95,
        cloudTint: 'rgba(206, 217, 229, 0.88)',
        cloudHighlight: 'rgba(234, 240, 246, 0.72)',
        sunrayOpacity: 0.06,
        starOpacity: 0,
        rainIntensity: 0,
        snowIntensity: 0,
        windForce: windNorm * 0.52,
        fogOpacity: 0.16,
        fogTint: 'rgba(196, 208, 220, 0.34)',
        lightningEnabled: false,
        waterTurbulence: 0.48,
        waterSplashRate: 0,
        vegetationSway: Math.max(0.32, windNorm * 0.55),
        roadWetness: 0.12,
        nightIllumination: 0.06,
      };

    case 'fog':
      return {
        category,
        isDay: true,
        inkTone: 'dark',
        skyTop: '#A4B2BF',
        skyMid: '#C3CDD6',
        skyBottom: '#DDE3E8',
        horizonGlow: 'rgba(238, 242, 246, 0.45)',
        surfaceBg: 'rgba(255, 255, 255, 0.34)',
        surfaceBorder: 'rgba(255, 255, 255, 0.45)',
        surfaceShadow: '0 12px 40px rgba(35, 55, 75, 0.08)',
        accentColor: '#3B5873',
        cityFilter: 'brightness(0.98) contrast(0.88) saturate(0.76)',
        islandShadow: 'drop-shadow(0 28px 34px rgba(56, 70, 88, 0.22))',
        cloudCount: 5,
        cloudOpacity: 0.68,
        cloudSpeedMultiplier: 0.42,
        cloudTint: 'rgba(222, 229, 236, 0.84)',
        cloudHighlight: 'rgba(245, 248, 250, 0.8)',
        sunrayOpacity: 0.08,
        starOpacity: 0,
        rainIntensity: 0,
        snowIntensity: 0,
        windForce: 0.16,
        fogOpacity: 0.72,
        fogTint: 'rgba(226, 233, 240, 0.62)',
        lightningEnabled: false,
        waterTurbulence: 0.22,
        waterSplashRate: 0,
        vegetationSway: 0.16,
        roadWetness: 0.28,
        nightIllumination: 0.12,
      };

    case 'rain':
      return {
        category,
        isDay: true,
        inkTone: 'light',
        skyTop: '#2E4057',
        skyMid: '#485E78',
        skyBottom: '#6D8198',
        horizonGlow: 'rgba(154, 178, 206, 0.2)',
        surfaceBg: 'rgba(22, 36, 56, 0.34)',
        surfaceBorder: 'rgba(255, 255, 255, 0.2)',
        surfaceShadow: '0 12px 40px rgba(10, 18, 32, 0.2)',
        accentColor: '#A8D4FF',
        cityFilter: 'brightness(0.85) contrast(1.06) saturate(0.84) hue-rotate(-4deg)',
        islandShadow: 'drop-shadow(0 36px 40px rgba(14, 24, 38, 0.48))',
        cloudCount: 7,
        cloudOpacity: 0.84,
        cloudSpeedMultiplier: 1.35,
        cloudTint: 'rgba(66, 84, 108, 0.86)',
        cloudHighlight: 'rgba(138, 158, 184, 0.45)',
        sunrayOpacity: 0,
        starOpacity: 0,
        rainIntensity: 0.65,
        snowIntensity: 0,
        windForce: Math.max(0.42, windNorm),
        fogOpacity: 0.26,
        fogTint: 'rgba(116, 138, 164, 0.36)',
        lightningEnabled: false,
        waterTurbulence: 0.72,
        waterSplashRate: 0.7,
        vegetationSway: Math.max(0.58, windNorm),
        roadWetness: 0.82,
        nightIllumination: 0.34,
      };

    case 'heavy-rain':
      return {
        category,
        isDay: true,
        inkTone: 'light',
        skyTop: '#202E42',
        skyMid: '#364961',
        skyBottom: '#53677E',
        horizonGlow: 'rgba(130, 156, 186, 0.16)',
        surfaceBg: 'rgba(18, 30, 48, 0.36)',
        surfaceBorder: 'rgba(255, 255, 255, 0.19)',
        surfaceShadow: '0 12px 40px rgba(8, 16, 28, 0.22)',
        accentColor: '#9ACBFF',
        cityFilter: 'brightness(0.77) contrast(1.09) saturate(0.78) hue-rotate(-5deg)',
        islandShadow: 'drop-shadow(0 38px 44px rgba(10, 18, 30, 0.58))',
        cloudCount: 8,
        cloudOpacity: 0.9,
        cloudSpeedMultiplier: 1.65,
        cloudTint: 'rgba(46, 62, 84, 0.9)',
        cloudHighlight: 'rgba(112, 134, 160, 0.4)',
        sunrayOpacity: 0,
        starOpacity: 0,
        rainIntensity: 0.92,
        snowIntensity: 0,
        windForce: Math.max(0.62, windNorm),
        fogOpacity: 0.36,
        fogTint: 'rgba(86, 108, 136, 0.42)',
        lightningEnabled: false,
        waterTurbulence: 0.92,
        waterSplashRate: 0.94,
        vegetationSway: Math.max(0.8, windNorm),
        roadWetness: 0.94,
        nightIllumination: 0.48,
      };

    case 'thunderstorm':
      return {
        category,
        isDay: true,
        inkTone: 'light',
        skyTop: '#141D2D',
        skyMid: '#243247',
        skyBottom: '#3B4C64',
        horizonGlow: 'rgba(148, 174, 214, 0.18)',
        surfaceBg: 'rgba(14, 22, 36, 0.38)',
        surfaceBorder: 'rgba(255, 255, 255, 0.19)',
        surfaceShadow: '0 12px 40px rgba(6, 12, 24, 0.24)',
        accentColor: '#B4D6FF',
        cityFilter: 'brightness(0.72) contrast(1.13) saturate(0.75) hue-rotate(-6deg)',
        islandShadow: 'drop-shadow(0 40px 46px rgba(6, 12, 22, 0.68))',
        cloudCount: 8,
        cloudOpacity: 0.92,
        cloudSpeedMultiplier: 1.95,
        cloudTint: 'rgba(30, 42, 62, 0.92)',
        cloudHighlight: 'rgba(98, 122, 154, 0.42)',
        sunrayOpacity: 0,
        starOpacity: 0,
        rainIntensity: 1.0,
        snowIntensity: 0,
        windForce: Math.max(0.78, windNorm),
        fogOpacity: 0.38,
        fogTint: 'rgba(66, 86, 114, 0.45)',
        lightningEnabled: true,
        waterTurbulence: 1.0,
        waterSplashRate: 1.0,
        vegetationSway: 0.96,
        roadWetness: 0.98,
        nightIllumination: 0.62,
      };

    case 'snow':
      return {
        category,
        isDay: true,
        inkTone: 'dark',
        skyTop: '#9BB5CE',
        skyMid: '#C5D7E8',
        skyBottom: '#EBF2F8',
        horizonGlow: 'rgba(255, 255, 255, 0.6)',
        surfaceBg: 'rgba(255, 255, 255, 0.34)',
        surfaceBorder: 'rgba(255, 255, 255, 0.46)',
        surfaceShadow: '0 12px 40px rgba(35, 55, 75, 0.08)',
        accentColor: '#2B6294',
        cityFilter: 'brightness(1.06) contrast(0.98) saturate(0.78) hue-rotate(6deg)',
        islandShadow: 'drop-shadow(0 32px 34px rgba(62, 86, 114, 0.24))',
        cloudCount: 6,
        cloudOpacity: 0.72,
        cloudSpeedMultiplier: 0.72,
        cloudTint: 'rgba(232, 240, 248, 0.88)',
        cloudHighlight: 'rgba(255, 255, 255, 0.95)',
        sunrayOpacity: 0.14,
        starOpacity: 0,
        rainIntensity: 0,
        snowIntensity: 0.85,
        windForce: Math.max(0.24, windNorm * 0.65),
        fogOpacity: 0.22,
        fogTint: 'rgba(234, 242, 250, 0.5)',
        lightningEnabled: false,
        waterTurbulence: 0.3,
        waterSplashRate: 0,
        vegetationSway: Math.max(0.28, windNorm * 0.45),
        roadWetness: 0.22,
        nightIllumination: 0.1,
      };
  }
}
