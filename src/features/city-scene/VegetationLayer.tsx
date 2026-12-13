import type { NormalizedRect } from '../cities/cityMetadata';
import type { EnvironmentProfile } from '../weather/environmentMapper';

interface VegetationLayerProps {
  zones: NormalizedRect[];
  env: EnvironmentProfile;
  reducedMotion: boolean;
}

export function VegetationLayer({ zones, env, reducedMotion }: VegetationLayerProps) {
  if (zones.length === 0) return null;

  const durationSec = Math.max(1.8, 5.4 - env.vegetationSway * 3.1);
  const opacity = 0.12 + env.vegetationSway * 0.2;
  const leafHighlight = env.isDay
    ? env.category === 'clear'
      ? 'rgba(218, 250, 168, 0.34)'
      : 'rgba(176, 214, 152, 0.22)'
    : 'rgba(98, 146, 128, 0.16)';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {zones.map((zone, idx) => (
        <div
          key={idx}
          className={reducedMotion ? '' : 'terra-canopy-sway'}
          style={{
            position: 'absolute',
            left: `${zone.x * 100}%`,
            top: `${zone.y * 100}%`,
            width: `${zone.w * 100}%`,
            height: `${zone.h * 100}%`,
            borderRadius: '46%',
            background: `radial-gradient(ellipse at 45% 45%, ${leafHighlight}, transparent 72%)`,
            mixBlendMode: 'soft-light',
            opacity,
            animationDuration: `${(durationSec + idx * 0.45).toFixed(2)}s`,
            animationDelay: `${(-idx * 0.85).toFixed(2)}s`,
            transformOrigin: '50% 65%',
          }}
        />
      ))}
    </div>
  );
}
