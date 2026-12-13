import type { EnvironmentProfile } from '../weather/environmentMapper';
import type { AnimationBudget } from './useAnimationBudget';
import { CloudLayer } from './CloudLayer';
import { FogLayer } from './FogLayer';
import { LightningLayer } from './LightningLayer';
import { RainLayer } from './RainLayer';
import { SnowLayer } from './SnowLayer';
import { SunrayLayer } from './SunrayLayer';

interface AtmosphereProps {
  env: EnvironmentProfile;
  budget: AnimationBudget;
  onLightningFlash: (intensity: number) => void;
}

export function Atmosphere({ env, budget, onLightningFlash }: AtmosphereProps) {
  return (
    <>
      {/* Full-viewport atmospheric sky canvas */}
      <div
        className="pointer-events-none fixed inset-0 transition-all duration-1000"
        style={{
          zIndex: 1,
          background: `linear-gradient(180deg, ${env.skyTop} 0%, ${env.skyMid} 52%, ${env.skyBottom} 100%)`,
        }}
        aria-hidden="true"
      />

      {/* Soft atmospheric horizon radial bloom */}
      <div
        className="pointer-events-none fixed inset-0 transition-all duration-1000"
        style={{
          zIndex: 2,
          background: `radial-gradient(ellipse 85% 55% at 50% 82%, ${env.horizonGlow}, transparent 75%)`,
        }}
        aria-hidden="true"
      />

      {/* Sunrays (day) & starfield (night) */}
      <SunrayLayer env={env} reducedMotion={budget.reducedMotion} />

      {/* Independently drifting volumetric clouds */}
      <CloudLayer env={env} reducedMotion={budget.reducedMotion} />

      {/* Background precipitation layer (behind the miniature city) */}
      <RainLayer env={env} budget={budget} depthMode="back" />
      <SnowLayer env={env} budget={budget} depthMode="back" />

      {/* Atmospheric fog & mist veil */}
      <FogLayer env={env} reducedMotion={budget.reducedMotion} />

      {/* Mid & foreground precipitation layer (in front of the miniature city) */}
      <RainLayer env={env} budget={budget} depthMode="front" />
      <SnowLayer env={env} budget={budget} depthMode="front" />

      {/* Full-screen thunderstorm lightning illumination */}
      <LightningLayer
        env={env}
        budget={budget}
        onFlashChange={onLightningFlash}
      />
    </>
  );
}
