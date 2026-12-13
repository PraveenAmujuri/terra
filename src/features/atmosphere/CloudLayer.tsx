import type { EnvironmentProfile } from '../weather/environmentMapper';

interface CloudLayerProps {
  env: EnvironmentProfile;
  reducedMotion: boolean;
}

interface CloudSpec {
  id: string;
  topPct: number;
  widthVw: number;
  heightPx: number;
  durationSec: number;
  delaySec: number;
  depthOpacity: number;
  blurPx: number;
}

const CLOUD_SPECS: CloudSpec[] = [
  { id: 'c1', topPct: 4, widthVw: 38, heightPx: 140, durationSec: 86, delaySec: -14, depthOpacity: 0.92, blurPx: 14 },
  { id: 'c2', topPct: 12, widthVw: 46, heightPx: 175, durationSec: 112, delaySec: -52, depthOpacity: 0.76, blurPx: 20 },
  { id: 'c3', topPct: 21, widthVw: 34, heightPx: 120, durationSec: 68, delaySec: -28, depthOpacity: 0.85, blurPx: 12 },
  { id: 'c4', topPct: 7, widthVw: 52, heightPx: 190, durationSec: 128, delaySec: -84, depthOpacity: 0.68, blurPx: 24 },
  { id: 'c5', topPct: 28, widthVw: 30, heightPx: 110, durationSec: 62, delaySec: -42, depthOpacity: 0.7, blurPx: 16 },
  { id: 'c6', topPct: 16, widthVw: 42, heightPx: 155, durationSec: 94, delaySec: -66, depthOpacity: 0.78, blurPx: 18 },
  { id: 'c7', topPct: 34, widthVw: 48, heightPx: 160, durationSec: 104, delaySec: -20, depthOpacity: 0.56, blurPx: 22 },
  { id: 'c8', topPct: 2, widthVw: 58, heightPx: 210, durationSec: 136, delaySec: -98, depthOpacity: 0.64, blurPx: 26 },
];

export function CloudLayer({ env, reducedMotion }: CloudLayerProps) {
  const activeClouds = CLOUD_SPECS.slice(0, env.cloudCount);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden transition-opacity duration-1000"
      style={{ opacity: env.cloudOpacity, zIndex: 4 }}
      aria-hidden="true"
    >
      {activeClouds.map((cloud) => {
        const adjustedDuration = cloud.durationSec / Math.max(0.35, env.cloudSpeedMultiplier);
        return (
          <div
            key={cloud.id}
            className={reducedMotion ? 'terra-cloud-static' : 'terra-cloud-drift'}
            style={{
              position: 'absolute',
              top: `${cloud.topPct}%`,
              left: 0,
              width: `${cloud.widthVw}vw`,
              minWidth: '280px',
              maxWidth: '760px',
              height: `${cloud.heightPx}px`,
              opacity: cloud.depthOpacity,
              animationDuration: `${adjustedDuration.toFixed(1)}s`,
              animationDelay: `${cloud.delaySec}s`,
            }}
          >
            <div
              className="relative h-full w-full"
              style={{
                filter: `blur(${cloud.blurPx}px)`,
                transition: 'background 1.2s ease',
              }}
            >
              {/* Layered soft volumetric cloud puffs */}
              <div
                className="absolute rounded-full transition-colors duration-1000"
                style={{
                  left: '14%',
                  top: '28%',
                  width: '48%',
                  height: '62%',
                  background: `radial-gradient(ellipse at 45% 35%, ${env.cloudHighlight}, ${env.cloudTint} 68%, transparent 100%)`,
                }}
              />
              <div
                className="absolute rounded-full transition-colors duration-1000"
                style={{
                  left: '36%',
                  top: '10%',
                  width: '44%',
                  height: '76%',
                  background: `radial-gradient(ellipse at 50% 30%, ${env.cloudHighlight}, ${env.cloudTint} 65%, transparent 100%)`,
                }}
              />
              <div
                className="absolute rounded-full transition-colors duration-1000"
                style={{
                  left: '56%',
                  top: '32%',
                  width: '38%',
                  height: '58%',
                  background: `radial-gradient(ellipse at 50% 40%, ${env.cloudHighlight}, ${env.cloudTint} 70%, transparent 100%)`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
