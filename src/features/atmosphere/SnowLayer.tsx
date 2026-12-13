import { useEffect, useRef } from 'react';
import type { EnvironmentProfile } from '../weather/environmentMapper';
import type { AnimationBudget } from './useAnimationBudget';

interface SnowLayerProps {
  env: EnvironmentProfile;
  budget: AnimationBudget;
  depthMode: 'back' | 'front';
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
}

export function SnowLayer({ env, budget, depthMode }: SnowLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (env.snowIntensity <= 0.01) {
      const clearTimer = window.setTimeout(() => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }, 1050);
      return () => window.clearTimeout(clearTimer);
    }

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = Math.round((depthMode === 'back' ? 85 : 65) * env.snowIntensity * budget.densityScale);

    const flakes: Snowflake[] = Array.from({ length: count }, () => {
      const isFront = depthMode === 'front';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isFront ? 1.8 + Math.random() * 2.8 : 1.0 + Math.random() * 1.6,
        speedY: isFront ? 42 + Math.random() * 48 : 22 + Math.random() * 26,
        swayAmp: isFront ? 18 + Math.random() * 24 : 10 + Math.random() * 14,
        swayFreq: 0.6 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        opacity: isFront ? 0.52 + Math.random() * 0.42 : 0.3 + Math.random() * 0.35,
      };
    });

    const drawFrame = (dtSec: number, elapsedSec: number) => {
      ctx.clearRect(0, 0, width, height);
      const windX = env.windForce * 52;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dtSec;
        f.x += (windX + Math.sin(elapsedSec * f.swayFreq + f.phase) * f.swayAmp) * dtSec;

        if (f.y > height + 16) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 16) f.x = -12;
        if (f.x < -16) f.x = width + 12;

        ctx.fillStyle = `rgba(248, 252, 255, ${f.opacity.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (!budget.shouldAnimate) {
      drawFrame(0, 0);
      return () => window.removeEventListener('resize', resize);
    }

    const startTime = performance.now();
    let lastTime = startTime;
    const tick = (now: number) => {
      const dtSec = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(dtSec, (now - startTime) / 1000);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [env.snowIntensity, env.windForce, budget.shouldAnimate, budget.densityScale, depthMode]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 transition-opacity duration-1000"
      style={{
        opacity: env.snowIntensity > 0.01 ? 1 : 0,
        zIndex: depthMode === 'back' ? 6 : 22,
      }}
      aria-hidden="true"
    />
  );
}
