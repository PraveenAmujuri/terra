import { useEffect, useMemo, useRef } from 'react';
import type { Point2D } from '../cities/cityMetadata';
import type { EnvironmentProfile } from '../weather/environmentMapper';
import type { AnimationBudget } from '../atmosphere/useAnimationBudget';
import { IDENTITY_TRANSFORM, type DioramaTransform } from './dioramaMatting';

interface WaterLayerProps {
  polygons: Point2D[][];
  env: EnvironmentProfile;
  budget: AnimationBudget;
  transform?: DioramaTransform;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

interface ShimmerStreak {
  x: number;
  y: number;
  len: number;
  phase: number;
  speed: number;
}

function pointInPolygon(x: number, y: number, poly: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function samplePointInPolygons(polygons: Point2D[][]): Point2D | null {
  if (polygons.length === 0) return null;
  const poly = polygons[Math.floor(Math.random() * polygons.length)];
  let minX = 1, maxX = 0, minY = 1, maxY = 0;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  for (let tries = 0; tries < 18; tries++) {
    const rx = minX + Math.random() * (maxX - minX);
    const ry = minY + Math.random() * (maxY - minY);
    if (pointInPolygon(rx, ry, poly)) {
      return { x: rx, y: ry };
    }
  }
  return { x: (minX + maxX) * 0.5, y: (minY + maxY) * 0.5 };
}

export function WaterLayer({
  polygons,
  env,
  budget,
  transform = IDENTITY_TRANSFORM,
}: WaterLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const mappedPolygons = useMemo(
    () =>
      polygons.map((poly) =>
        poly.map((p) => ({
          x: transform.offsetX + p.x * transform.scaleX,
          y: transform.offsetY + p.y * transform.scaleY,
        }))
      ),
    [polygons, transform.offsetX, transform.offsetY, transform.scaleX, transform.scaleY]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mappedPolygons.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 512;
    canvas.width = size;
    canvas.height = size;

    const shimmers: ShimmerStreak[] = [];
    for (let i = 0; i < 34; i++) {
      const pt = samplePointInPolygons(mappedPolygons);
      if (pt) {
        shimmers.push({
          x: pt.x * size,
          y: pt.y * size,
          len: 8 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 1.4,
        });
      }
    }

    const ripples: Ripple[] = [];
    let rafId = 0;
    let spawnAccumulator = 0;

    const draw = (dtSec: number, elapsedSec: number) => {
      ctx.clearRect(0, 0, size, size);
      ctx.save();

      // Clip strictly to real water polygons
      ctx.beginPath();
      for (const poly of mappedPolygons) {
        if (poly.length < 3) continue;
        ctx.moveTo(poly[0].x * size, poly[0].y * size);
        for (let i = 1; i < poly.length; i++) {
          ctx.lineTo(poly[i].x * size, poly[i].y * size);
        }
        ctx.closePath();
      }
      ctx.clip();

      // 1. Gentle flowing water light shimmers
      const shimmerAlphaBase = env.isDay
        ? env.category === 'clear'
          ? 0.42
          : env.category === 'partly-cloudy'
            ? 0.3
            : 0.18
        : 0.24;
      const shimmerColor = env.isDay
        ? env.category === 'clear'
          ? '255, 252, 238'
          : '225, 238, 252'
        : '185, 214, 255';

      ctx.lineCap = 'round';
      for (const s of shimmers) {
        const wave = 0.5 + 0.5 * Math.sin(elapsedSec * s.speed * (0.7 + env.waterTurbulence) + s.phase);
        const driftX = Math.sin(elapsedSec * 0.6 + s.phase) * 3.5;
        const alpha = shimmerAlphaBase * wave;
        ctx.strokeStyle = `rgba(${shimmerColor}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s.x + driftX - s.len * 0.5, s.y);
        ctx.lineTo(s.x + driftX + s.len * 0.5, s.y - s.len * 0.22);
        ctx.stroke();
      }

      // 2. Raindrop impact rings and micro-splashes on water surfaces
      if (env.waterSplashRate > 0.05) {
        spawnAccumulator += dtSec * (12 + env.waterSplashRate * 28) * budget.densityScale;
        while (spawnAccumulator >= 1) {
          spawnAccumulator -= 1;
          const pt = samplePointInPolygons(mappedPolygons);
          if (pt && ripples.length < 55) {
            ripples.push({
              x: pt.x * size,
              y: pt.y * size,
              radius: 1,
              maxRadius: 6 + Math.random() * 10 * (0.7 + env.waterSplashRate * 0.5),
              alpha: 0.55 + Math.random() * 0.3,
              speed: 18 + Math.random() * 14,
            });
          }
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += r.speed * dtSec;
        const progress = r.radius / r.maxRadius;
        if (progress >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const a = r.alpha * (1 - progress);
        ctx.strokeStyle = `rgba(230, 244, 255, ${a.toFixed(3)})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        // Isometric foreshortened ellipse ripple
        ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.54, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Brief vertical splash crown right at impact
        if (progress < 0.25) {
          ctx.fillStyle = `rgba(242, 250, 255, ${(a * 1.1).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(r.x, r.y - progress * 10, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    if (!budget.shouldAnimate) {
      draw(0, 0);
      return;
    }

    const start = performance.now();
    let last = start;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(dt, (now - start) / 1000);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [mappedPolygons, env.isDay, env.category, env.waterTurbulence, env.waterSplashRate, budget.shouldAnimate, budget.densityScale]);

  if (polygons.length === 0) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ mixBlendMode: 'screen' }}
      aria-hidden="true"
    />
  );
}
