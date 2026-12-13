import { useEffect, useState } from 'react';
import type { CityProfile } from '../cities/cityMetadata';
import type { EnvironmentProfile } from '../weather/environmentMapper';
import type { AnimationBudget } from '../atmosphere/useAnimationBudget';
import { extractDioramaCutout, getCachedCutout } from './dioramaMatting';
import { IlluminationLayer } from './IlluminationLayer';
import { VegetationLayer } from './VegetationLayer';
import { WaterLayer } from './WaterLayer';

interface CitySceneProps {
  city: CityProfile;
  env: EnvironmentProfile;
  budget: AnimationBudget;
  lightningFlash: number;
}

export function CityScene({ city, env, budget, lightningFlash }: CitySceneProps) {
  const rawUrl = city.artwork.dioramaUrl;
  const [cutoutUrl, setCutoutUrl] = useState<string>(() => getCachedCutout(rawUrl) ?? rawUrl);
  const [isMatted, setIsMatted] = useState<boolean>(() => Boolean(getCachedCutout(rawUrl)));
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
    const cached = getCachedCutout(rawUrl);
    if (cached) {
      setCutoutUrl(cached);
      setIsMatted(true);
      return;
    }

    setCutoutUrl(rawUrl);
    setIsMatted(false);

    let cancelled = false;
    extractDioramaCutout(rawUrl, city.artwork.latticeSkyCutoffY ?? 0.35).then((processedUrl) => {
      if (!cancelled) {
        setCutoutUrl(processedUrl);
        setIsMatted(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [rawUrl, city.artwork.latticeSkyCutoffY]);

  // Combine atmospheric color grading with synchronized thunderstorm lightning flash boost
  const lightningBoost = lightningFlash > 0.05
    ? ` brightness(${(1 + lightningFlash * 0.45).toFixed(2)}) contrast(${(1 + lightningFlash * 0.14).toFixed(2)})`
    : '';

  const combinedFilter = `${env.cityFilter}${lightningBoost} ${env.islandShadow}`;

  return (
    <div
      className="relative mx-auto flex select-none items-center justify-center"
      style={{ zIndex: 12 }}
      aria-label={`Stationary 3D miniature diorama of ${city.name}, ${city.country}`}
    >
      {/* Stationary 1:1 miniature diorama container — no rotation, zoom, or dragging */}
      <div
        className="relative aspect-square w-[min(88vw,500px)] sm:w-[min(74vw,580px)] lg:w-[min(56vw,640px)] xl:w-[min(54vw,710px)]"
        style={{
          transition: 'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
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
              src={cutoutUrl}
              alt={`Detailed 3D miniature diorama of ${city.name}, ${city.country}`}
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setLoadError(true)}
              className="h-full w-full object-contain transition-opacity duration-500"
              style={{
                opacity: isMatted ? 1 : 0.92,
                // Gentle radial feather only during the brief ~20ms before alpha cutout finishes
                maskImage: isMatted
                  ? undefined
                  : 'radial-gradient(circle at 50% 52%, black 52%, transparent 74%)',
                WebkitMaskImage: isMatted
                  ? undefined
                  : 'radial-gradient(circle at 50% 52%, black 52%, transparent 74%)',
              }}
            />

            {/* Living environmental layers aligned strictly to the stationary diorama */}
            <WaterLayer
              polygons={city.artwork.waterPolygons}
              env={env}
              budget={budget}
            />
            <VegetationLayer
              zones={city.artwork.vegetationZones}
              env={env}
              reducedMotion={budget.reducedMotion}
            />
            <IlluminationLayer
              hotspots={city.artwork.illuminationHotspots}
              wetRoads={city.artwork.wetRoadZones}
              env={env}
              reducedMotion={budget.reducedMotion}
            />
          </div>
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center rounded-2xl border p-8 text-center"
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
