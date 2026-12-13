import type { EnvironmentProfile } from '../weather/environmentMapper';

interface FogLayerProps {
  env: EnvironmentProfile;
  reducedMotion: boolean;
}

export function FogLayer({ env, reducedMotion }: FogLayerProps) {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden transition-opacity duration-1000"
      style={{ opacity: env.fogOpacity, zIndex: 18 }}
      aria-hidden="true"
    >
      {/* Low drifting mist veil */}
      <div
        className={reducedMotion ? '' : 'terra-fog-drift-a'}
        style={{
          position: 'absolute',
          inset: '-10% -20%',
          background: `radial-gradient(ellipse 60% 35% at 28% 72%, ${env.fogTint}, transparent 75%), radial-gradient(ellipse 55% 30% at 75% 65%, ${env.fogTint}, transparent 75%)`,
        }}
      />
      {/* Mid horizon atmospheric haze */}
      <div
        className={reducedMotion ? '' : 'terra-fog-drift-b'}
        style={{
          position: 'absolute',
          inset: '-10% -20%',
          background: `linear-gradient(180deg, transparent 15%, ${env.fogTint} 58%, ${env.fogTint} 100%)`,
          opacity: 0.72,
        }}
      />
    </div>
  );
}
