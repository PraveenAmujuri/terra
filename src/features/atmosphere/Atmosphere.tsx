import { useEffect, useState } from 'react';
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

interface SkySnapshot {
  key: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  horizonGlow: string;
}

function makeSkySnapshot(env: EnvironmentProfile): SkySnapshot {
  return {
    key: `${env.skyTop}|${env.skyMid}|${env.skyBottom}|${env.horizonGlow}`,
    skyTop: env.skyTop,
    skyMid: env.skyMid,
    skyBottom: env.skyBottom,
    horizonGlow: env.horizonGlow,
  };
}

export function Atmosphere({ env, budget, onLightningFlash }: AtmosphereProps) {
  const nextSky = makeSkySnapshot(env);
  const [prevSky, setPrevSky] = useState<SkySnapshot | null>(null);
  const [activeSky, setActiveSky] = useState<SkySnapshot>(nextSky);
  const [activeOpacity, setActiveOpacity] = useState<number>(1);

  if (nextSky.key !== activeSky.key) {
    setPrevSky(activeSky);
    setActiveSky(nextSky);
    setActiveOpacity(0);
  }

  useEffect(() => {
    if (!prevSky) return;

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setActiveOpacity(1);
      });
    });

    const fadeMs = budget.reducedMotion ? 220 : 950;
    const clearTimer = window.setTimeout(() => {
      setPrevSky(null);
    }, fadeMs + 80);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(clearTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSky.key, budget.reducedMotion]);

  const fadeDurationMs = budget.reducedMotion ? 200 : 920;

  return (
    <>
      {/* Previous sky gradient base during smooth crossfade */}
      {prevSky && (
        <div
          className="pointer-events-none fixed inset-0"
          style={{
            zIndex: 1,
            background: `linear-gradient(180deg, ${prevSky.skyTop} 0%, ${prevSky.skyMid} 52%, ${prevSky.skyBottom} 100%)`,
          }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 85% 55% at 50% 82%, ${prevSky.horizonGlow}, transparent 75%)`,
            }}
          />
        </div>
      )}

      {/* Active full-viewport atmospheric sky canvas + horizon radial bloom */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          zIndex: 1,
          opacity: activeOpacity,
          transition:
            activeOpacity === 0
              ? 'none'
              : `opacity ${fadeDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          background: `linear-gradient(180deg, ${activeSky.skyTop} 0%, ${activeSky.skyMid} 52%, ${activeSky.skyBottom} 100%)`,
        }}
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 85% 55% at 50% 82%, ${activeSky.horizonGlow}, transparent 75%)`,
          }}
        />
      </div>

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
