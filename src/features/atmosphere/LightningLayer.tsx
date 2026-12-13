import { useEffect, useState } from 'react';
import type { EnvironmentProfile } from '../weather/environmentMapper';
import type { AnimationBudget } from './useAnimationBudget';

interface LightningLayerProps {
  env: EnvironmentProfile;
  budget: AnimationBudget;
  onFlashChange: (intensity: number) => void;
}

interface BoltPath {
  pathD: string;
  xOrigin: number;
}

function generateBoltPath(): BoltPath {
  const startX = 18 + Math.random() * 64;
  let x = startX;
  let y = 0;
  const segments: string[] = [`M ${x.toFixed(1)} 0`];
  const steps = 9;
  for (let i = 1; i <= steps; i++) {
    x += (Math.random() - 0.5) * 9;
    y = (i / steps) * 58;
    segments.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return { pathD: segments.join(' '), xOrigin: startX };
}

export function LightningLayer({ env, budget, onFlashChange }: LightningLayerProps) {
  const [flashIntensity, setFlashIntensity] = useState(0);
  const [bolt, setBolt] = useState<BoltPath | null>(null);

  useEffect(() => {
    if (!env.lightningEnabled || !budget.shouldAnimate) {
      setFlashIntensity(0);
      setBolt(null);
      onFlashChange(0);
      return;
    }

    let cancelled = false;
    const timers: number[] = [];

    const setFlash = (value: number) => {
      if (cancelled) return;
      setFlashIntensity(value);
      onFlashChange(value);
    };

    const scheduleStrike = (initialDelayMs?: number) => {
      const waitMs = initialDelayMs ?? 3600 + Math.random() * 5200;
      const strikeTimer = window.setTimeout(() => {
        if (cancelled) return;
        const newBolt = generateBoltPath();
        setBolt(newBolt);

        // Multi-pulse realistic lightning illumination sequence
        setFlash(0.88);
        timers.push(window.setTimeout(() => setFlash(0.24), 75));
        timers.push(window.setTimeout(() => setFlash(1.0), 145));
        timers.push(window.setTimeout(() => setFlash(0.32), 235));
        timers.push(
          window.setTimeout(() => {
            setFlash(0);
            setBolt(null);
          }, 420)
        );

        scheduleStrike();
      }, waitMs);

      timers.push(strikeTimer);
    };

    // First strike arrives promptly so storm feels alive immediately
    scheduleStrike(1600);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      onFlashChange(0);
    };
  }, [env.lightningEnabled, budget.shouldAnimate, onFlashChange]);

  if (!env.lightningEnabled && flashIntensity === 0) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ zIndex: 25 }}
      aria-hidden="true"
    >
      {/* Full-screen atmospheric lightning illumination */}
      <div
        className="absolute inset-0 transition-opacity duration-75"
        style={{
          opacity: flashIntensity * 0.42,
          background: bolt
            ? `radial-gradient(circle at ${bolt.xOrigin}% 14%, rgba(235, 244, 255, 0.95), rgba(180, 212, 255, 0.48) 45%, rgba(140, 178, 240, 0.16) 100%)`
            : 'rgba(220, 236, 255, 0.5)',
        }}
      />

      {/* Crisp forked sky discharge in upper sky behind/above diorama */}
      {bolt && flashIntensity > 0.35 && (
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ opacity: Math.min(1, flashIntensity) }}
        >
          <path
            d={bolt.pathD}
            fill="none"
            stroke="rgba(218, 236, 255, 0.45)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d={bolt.pathD}
            fill="none"
            stroke="rgba(255, 255, 255, 0.96)"
            strokeWidth="0.32"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
