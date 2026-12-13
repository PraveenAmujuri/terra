import type { EnvironmentProfile } from '../weather/environmentMapper';

interface SunrayLayerProps {
  env: EnvironmentProfile;
  reducedMotion: boolean;
}

const STARS = [
  { x: 8, y: 11, s: 2, d: 3.6 },
  { x: 16, y: 22, s: 1.5, d: 4.8 },
  { x: 24, y: 9, s: 2.2, d: 5.2 },
  { x: 31, y: 17, s: 1.5, d: 3.9 },
  { x: 42, y: 7, s: 2, d: 4.4 },
  { x: 54, y: 14, s: 1.8, d: 5.6 },
  { x: 63, y: 8, s: 2.4, d: 4.1 },
  { x: 72, y: 19, s: 1.6, d: 3.7 },
  { x: 81, y: 10, s: 2.1, d: 5.0 },
  { x: 89, y: 21, s: 1.8, d: 4.3 },
  { x: 93, y: 9, s: 2, d: 3.5 },
  { x: 12, y: 31, s: 1.5, d: 4.9 },
  { x: 77, y: 29, s: 1.7, d: 5.4 },
  { x: 48, y: 23, s: 1.5, d: 4.2 },
  { x: 67, y: 27, s: 1.6, d: 4.6 },
  { x: 20, y: 28, s: 1.4, d: 5.1 },
];

export function SunrayLayer({ env, reducedMotion }: SunrayLayerProps) {
  return (
    <>
      {/* Daytime volumetric sun glow & drifting light shafts */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden transition-opacity duration-1000"
        style={{ opacity: env.sunrayOpacity, zIndex: 3 }}
        aria-hidden="true"
      >
        <div
          className={reducedMotion ? '' : 'terra-sun-pulse'}
          style={{
            position: 'absolute',
            top: '-12%',
            right: '8%',
            width: '48vmax',
            height: '48vmax',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(255, 248, 224, 0.72) 0%, rgba(255, 232, 178, 0.28) 38%, rgba(255, 224, 160, 0) 72%)',
          }}
        />
        <div
          className={reducedMotion ? '' : 'terra-sunray-shimmer'}
          style={{
            position: 'absolute',
            top: '-18%',
            right: '-6%',
            width: '72vw',
            height: '115vh',
            transformOrigin: 'top right',
            background:
              'conic-gradient(from 208deg at 88% 8%, transparent 0deg, rgba(255,248,225,0.22) 10deg, transparent 22deg, rgba(255,246,216,0.16) 35deg, transparent 48deg, rgba(255,248,224,0.18) 62deg, transparent 78deg)',
          }}
        />
      </div>

      {/* Nighttime subtle starfield */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden transition-opacity duration-1000"
        style={{ opacity: env.starOpacity, zIndex: 2 }}
        aria-hidden="true"
      >
        {STARS.map((star, idx) => (
          <span
            key={idx}
            className={reducedMotion ? '' : 'terra-star-twinkle'}
            style={{
              position: 'absolute',
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.s}px`,
              height: `${star.s}px`,
              borderRadius: '9999px',
              backgroundColor: 'rgba(232, 242, 255, 0.9)',
              boxShadow: '0 0 6px rgba(210, 230, 255, 0.55)',
              animationDuration: `${star.d}s`,
              animationDelay: `${(idx * 0.45) % 4}s`,
            }}
          />
        ))}
      </div>
    </>
  );
}
