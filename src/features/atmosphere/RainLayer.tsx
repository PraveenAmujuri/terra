import { useEffect, useRef } from 'react';
import type { EnvironmentProfile } from '../weather/environmentMapper';
import type { AnimationBudget } from './useAnimationBudget';

interface RainLayerProps {
  env: EnvironmentProfile;
  budget: AnimationBudget;
  /** 'back' renders fine background rain behind the diorama; 'front' renders mid & foreground rain + lens droplets */
  depthMode: 'back' | 'front';
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  width: number;
  opacity: number;
  layer: 0 | 1 | 2;
}

interface GlassDroplet {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  driftSpeed: number;
  life: number;
  maxLife: number;
}

export function RainLayer({ env, budget, depthMode }: RainLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (env.rainIntensity <= 0.01) {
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

    const baseCount =
      depthMode === 'back'
        ? Math.round(135 * env.rainIntensity * budget.densityScale)
        : Math.round(160 * env.rainIntensity * budget.densityScale);

    const createDrop = (randomY: boolean): RainDrop => {
      if (depthMode === 'back') {
        return {
          x: Math.random() * (width + 260) - 130,
          y: randomY ? Math.random() * height : -30 - Math.random() * 140,
          len: 10 + Math.random() * 10,
          speed: 520 + Math.random() * 260,
          width: 0.75 + Math.random() * 0.45,
          opacity: 0.14 + Math.random() * 0.16,
          layer: 0,
        };
      }
      // Front canvas holds layer 1 (city midground) and layer 2 (foreground depth streaks)
      const isForeground = Math.random() < 0.24;
      if (isForeground) {
        return {
          x: Math.random() * (width + 320) - 160,
          y: randomY ? Math.random() * height : -60 - Math.random() * 160,
          len: 28 + Math.random() * 24,
          speed: 980 + Math.random() * 380,
          width: 1.55 + Math.random() * 0.85,
          opacity: 0.26 + Math.random() * 0.22,
          layer: 2,
        };
      }
      return {
        x: Math.random() * (width + 280) - 140,
        y: randomY ? Math.random() * height : -40 - Math.random() * 140,
        len: 16 + Math.random() * 14,
        speed: 720 + Math.random() * 280,
        width: 1.0 + Math.random() * 0.55,
        opacity: 0.22 + Math.random() * 0.22,
        layer: 1,
      };
    };

    const drops: RainDrop[] = Array.from({ length: baseCount }, () => createDrop(true));

    // Subtle foreground bokeh droplets near edges in heavy rain
    const dropletCount =
      depthMode === 'front' && env.rainIntensity >= 0.55
        ? Math.round(14 * env.rainIntensity * budget.densityScale)
        : 0;
    const glassDroplets: GlassDroplet[] = Array.from({ length: dropletCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.5 + Math.random() * 2.5,
      alpha: 0.08 + Math.random() * 0.14,
      driftSpeed: 10 + Math.random() * 24,
      life: Math.random() * 6,
      maxLife: 5 + Math.random() * 5,
    }));

    const windAngleRad = (0.08 + env.windForce * 0.24) * (env.category === 'thunderstorm' ? 1.15 : 1);
    const sinA = Math.sin(windAngleRad);
    const cosA = Math.cos(windAngleRad);

    const strokeRgb = env.isDay ? '218, 234, 252' : '188, 214, 248';

    const drawFrame = (dtSec: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.x += sinA * d.speed * dtSec;
        d.y += cosA * d.speed * dtSec;

        if (d.y > height + 60 || d.x > width + 220) {
          d.x = Math.random() * (width + 320) - 220;
          d.y = -20 - Math.random() * 110;
        }

        const x2 = d.x - sinA * d.len;
        const y2 = d.y - cosA * d.len;

        ctx.strokeStyle = `rgba(${strokeRgb}, ${d.opacity.toFixed(3)})`;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      if (glassDroplets.length > 0) {
        for (let i = 0; i < glassDroplets.length; i++) {
          const g = glassDroplets[i];
          g.life += dtSec;
          g.y += g.driftSpeed * dtSec;
          if (g.life > g.maxLife || g.y > height + 20) {
            g.x = Math.random() * width;
            g.y = Math.random() * height * 0.85;
            g.life = 0;
          }
          const fade = Math.sin(Math.min(1, g.life / g.maxLife) * Math.PI);
          ctx.fillStyle = `rgba(${strokeRgb}, ${(g.alpha * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (!budget.shouldAnimate) {
      drawFrame(0);
      return () => window.removeEventListener('resize', resize);
    }

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dtSec = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(dtSec);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [env.rainIntensity, env.windForce, env.isDay, env.category, budget.shouldAnimate, budget.densityScale, depthMode]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 transition-opacity duration-1000"
      style={{
        opacity: env.rainIntensity > 0.01 ? 1 : 0,
        zIndex: depthMode === 'back' ? 6 : 22,
      }}
      aria-hidden="true"
    />
  );
}
