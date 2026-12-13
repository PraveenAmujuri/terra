import type { IlluminationHotspot, WetRoadZone } from '../cities/cityMetadata';
import type { EnvironmentProfile } from '../weather/environmentMapper';
import { IDENTITY_TRANSFORM, type DioramaTransform } from './dioramaMatting';

interface IlluminationLayerProps {
  hotspots: IlluminationHotspot[];
  wetRoads: WetRoadZone[];
  env: EnvironmentProfile;
  reducedMotion: boolean;
  transform?: DioramaTransform;
}

export function IlluminationLayer({
  hotspots,
  wetRoads,
  env,
  reducedMotion,
  transform = IDENTITY_TRANSFORM,
}: IlluminationLayerProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Rain-slicked wet road specular sheen */}
      {wetRoads.length > 0 && (
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: env.roadWetness }}
        >
          {wetRoads.map((road, idx) => (
            <div
              key={idx}
              className={reducedMotion ? '' : 'terra-wet-sheen'}
              style={{
                position: 'absolute',
                left: `${(transform.offsetX + road.x * transform.scaleX) * 100}%`,
                top: `${(transform.offsetY + road.y * transform.scaleY) * 100}%`,
                width: `${road.w * transform.scaleX * 100}%`,
                height: `${road.h * transform.scaleY * 100}%`,
                transform: `rotate(${road.angle}deg)`,
                borderRadius: '9999px',
                background: env.isDay
                  ? 'linear-gradient(90deg, transparent, rgba(226, 240, 255, 0.34), rgba(255, 255, 255, 0.22), transparent)'
                  : 'linear-gradient(90deg, transparent, rgba(255, 210, 128, 0.32), rgba(168, 206, 255, 0.26), transparent)',
                mixBlendMode: 'screen',
                filter: 'blur(3px)',
                animationDelay: `${idx * 1.1}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Nighttime & dusk warm building window glows & landmark uplights */}
      {hotspots.length > 0 && (
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: env.nightIllumination }}
        >
          {hotspots.map((spot) => (
            <div
              key={spot.id}
              className={spot.pulse && !reducedMotion ? 'terra-beacon-pulse' : ''}
              style={{
                position: 'absolute',
                left: `${(transform.offsetX + spot.x * transform.scaleX) * 100}%`,
                top: `${(transform.offsetY + spot.y * transform.scaleY) * 100}%`,
                width: `${spot.radius * 200 * transform.scaleX}%`,
                height: `${spot.radius * 200 * transform.scaleY}%`,
                transform: 'translate(-50%, -50%)',
                borderRadius: '9999px',
                background: `radial-gradient(circle, ${spot.color} 0%, ${spot.color}66 28%, transparent 72%)`,
                opacity: spot.intensity * 0.62,
                mixBlendMode: 'screen',
                filter: 'blur(4px)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
