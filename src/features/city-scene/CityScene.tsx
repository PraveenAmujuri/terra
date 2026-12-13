import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { CityProfile } from '../cities/cityMetadata';
import type { EnvironmentProfile } from '../weather/environmentMapper';
import type { AnimationBudget } from '../atmosphere/useAnimationBudget';
import {
  extractDioramaCutout,
  getCachedCutout,
  IDENTITY_TRANSFORM,
  type DioramaCutoutResult,
} from './dioramaMatting';
import { IlluminationLayer } from './IlluminationLayer';
import { VegetationLayer } from './VegetationLayer';
import { WaterLayer } from './WaterLayer';

interface CitySceneProps {
  city: CityProfile;
  env: EnvironmentProfile;
  budget: AnimationBudget;
  lightningFlash: number;
  cutout?: DioramaCutoutResult;
}

export function CityScene({
  city,
  env,
  budget,
  lightningFlash,
  cutout: providedCutout,
}: CitySceneProps) {
  const rawUrl = city.artwork.dioramaUrl;
  const [internalCutout, setInternalCutout] = useState<DioramaCutoutResult>(
    () => providedCutout ?? getCachedCutout(rawUrl) ?? { url: rawUrl, transform: IDENTITY_TRANSFORM }
  );
  const [internalMatted, setInternalMatted] = useState<boolean>(
    () => Boolean(providedCutout ?? getCachedCutout(rawUrl))
  );
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
    if (providedCutout) {
      setInternalCutout(providedCutout);
      setInternalMatted(true);
      return;
    }

    const cached = getCachedCutout(rawUrl);
    if (cached) {
      setInternalCutout(cached);
      setInternalMatted(true);
      return;
    }

    setInternalCutout({ url: rawUrl, transform: IDENTITY_TRANSFORM });
    setInternalMatted(false);

    let cancelled = false;
    extractDioramaCutout(rawUrl, city.artwork.latticeSkyCutoffY ?? 0.35).then((result) => {
      if (!cancelled) {
        setInternalCutout(result);
        setInternalMatted(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [providedCutout, rawUrl, city.artwork.latticeSkyCutoffY]);

  const cutout = providedCutout ?? internalCutout;
  const isMatted = providedCutout ? true : internalMatted;

  // Combine atmospheric color grading with synchronized thunderstorm lightning flash boost
  const lightningBoost = lightningFlash > 0.05
    ? ` brightness(${(1 + lightningFlash * 0.45).toFixed(2)}) contrast(${(1 + lightningFlash * 0.14).toFixed(2)})`
    : '';

  const combinedFilter = `${env.cityFilter}${lightningBoost} ${env.islandShadow}`;

  // Real bounds of the opaque diorama inside the square cutout (defaults to the
  // whole canvas when the matte is unavailable or still in flight).
  const contentWidth = cutout.contentBox?.width ?? 1;
  const contentHeight = cutout.contentBox?.height ?? 1;

  const artStyle = {
    '--city-cw': contentWidth,
    '--city-ch': contentHeight,
    transition: 'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
  } as CSSProperties;

  return (
    <div
      className="relative mx-auto flex w-full select-none items-center justify-center"
      style={{ zIndex: 12 }}
      aria-label={`Stationary 3D miniature diorama of ${city.name}, ${city.country}`}
    >
      {/* Stationary 1:1 miniature diorama container — no rotation, zoom, or dragging */}
      <div className="city-art relative" style={artStyle}>
        {!loadError ? (
          <div
            className="relative h-full w-full"
            style={{
              filter: combinedFilter,
              transition:
                lightningFlash > 0.05
                  ? 'filter 60ms linear'
                  : 'filter 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <img
              key={city.id}
              src={cutout.url}
              alt={`Detailed 3D miniature diorama of ${city.name}, ${city.country}`}
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setLoadError(true)}
              className="h-full w-full object-contain transition-opacity duration-500"
              style={{
                opacity: isMatted ? 1 : 0.94,
              }}
            />

            {/* Living environmental layers aligned strictly to the stationary diorama */}
            <WaterLayer
              polygons={city.artwork.waterPolygons}
              env={env}
              budget={budget}
              transform={cutout.transform}
            />
            <VegetationLayer
              zones={city.artwork.vegetationZones}
              env={env}
              reducedMotion={budget.reducedMotion}
              transform={cutout.transform}
            />
            <IlluminationLayer
              hotspots={city.artwork.illuminationHotspots}
              wetRoads={city.artwork.wetRoadZones}
              env={env}
              reducedMotion={budget.reducedMotion}
              transform={cutout.transform}
            />
          </div>
        ) : (
          <div
            className="absolute inset-0 m-auto flex h-full max-h-[420px] w-full max-w-[420px] flex-col items-center justify-center rounded-2xl border p-8 text-center"
            style={{
              backgroundColor: env.surfaceBg,
              borderColor: env.surfaceBorder,
            }}
          >
            <p className="font-display text-2xl font-semibold">{city.name}</p>
            <p className="mt-2 text-sm opacity-75">
              Miniature diorama artwork unavailable.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
