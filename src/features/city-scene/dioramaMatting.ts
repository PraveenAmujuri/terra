/**
 * Extracts a clean transparent PNG cutout from a 3D miniature diorama rendered
 * on a solid studio sky-blue backdrop (#CBE0F7). Uses exterior BFS flood-fill
 * so interior water, glass towers, and white limestone landmarks remain intact,
 * followed by selective upper-sky lattice keying (for Eiffel/Tokyo Tower) and
 * anti-aliased edge despill for halo-free blending over dark/night skies.
 */

export interface DioramaTransform {
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
}

export interface DioramaCutoutResult {
  url: string;
  transform: DioramaTransform;
  /**
   * Fraction (0–1) of the square cutout that is actually occupied by the
   * opaque diorama. The matted canvas keeps symmetric transparent breathing
   * room around the island; knowing the real bounds lets the scene size the
   * visible artwork to the stage instead of the padded square.
   */
  contentBox?: { width: number; height: number };
}

export const IDENTITY_TRANSFORM: DioramaTransform = {
  offsetX: 0,
  offsetY: 0,
  scaleX: 1,
  scaleY: 1,
};

const cutoutCache = new Map<string, DioramaCutoutResult>();
const inflightCache = new Map<string, Promise<DioramaCutoutResult>>();

export function getCachedCutout(url: string): DioramaCutoutResult | undefined {
  return cutoutCache.get(url);
}

export async function extractDioramaCutout(
  imageUrl: string,
  latticeSkyCutoffY = 0.35
): Promise<DioramaCutoutResult> {
  const existing = cutoutCache.get(imageUrl);
  if (existing) return existing;

  const inflight = inflightCache.get(imageUrl);
  if (inflight) return inflight;

  const job = new Promise<DioramaCutoutResult>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      try {
        const isCompactLowPower =
          typeof window !== 'undefined' &&
          window.innerWidth < 640 &&
          (navigator.hardwareConcurrency || 4) <= 4;
        const maxDim = isCompactLowPower ? 768 : 1024;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ url: imageUrl, transform: IDENTITY_TRANSFORM });
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Sample average backdrop RGB from sky-blue corners & top edge
        const sampleCoords = [
          [4, 4],
          [w - 5, 4],
          [4, h - 5],
          [w - 5, h - 5],
          [Math.floor(w * 0.25), 4],
          [Math.floor(w * 0.5), 4],
          [Math.floor(w * 0.75), 4],
        ];
        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        let skySamples = 0;
        for (const [sx, sy] of sampleCoords) {
          const i = (sy * w + sx) * 4;
          const sr = data[i];
          const sg = data[i + 1];
          const sb = data[i + 2];
          if (data[i + 3] > 200 && sb > sr + 10 && sb > 160) {
            bgR += sr;
            bgG += sg;
            bgB += sb;
            skySamples++;
          }
        }
        if (skySamples > 0) {
          bgR /= skySamples;
          bgG /= skySamples;
          bgB /= skySamples;
        } else {
          bgR = 203;
          bgG = 224;
          bgB = 247;
        }

        const total = w * h;
        const bgMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isBackgroundCandidate = (idx: number, x: number, y: number): boolean => {
          const p = idx * 4;
          if (data[p + 3] < 24) {
            return true;
          }

          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];

          const dr = r - bgR;
          const dg = g - bgG;
          const db = b - bgB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);

          // Primary studio sky-blue backdrop match (accommodates subtle top-to-bottom gradient)
          if (dist < 44 && b > r + 10) {
            return true;
          }

          // Soft blue-tinted studio ground cast shadow on the lower-right backdrop
          if (
            x > w * 0.45 &&
            y > h * 0.44 &&
            b > g + 14 &&
            b > r + 30 &&
            g > r + 10 &&
            r > 82 &&
            b > 162
          ) {
            return true;
          }

          return false;
        };

        const enqueue = (x: number, y: number) => {
          const idx = y * w + x;
          if (bgMask[idx]) return;
          if (isBackgroundCandidate(idx, x, y)) {
            bgMask[idx] = 1;
            queue[tail++] = idx;
          }
        };

        // Seed BFS from all 4 image edges
        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        // 4-connected BFS flood fill
        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;

          if (x > 0) enqueue(x - 1, y);
          if (x < w - 1) enqueue(x + 1, y);
          if (y > 0) enqueue(x, y - 1);
          if (y < h - 1) enqueue(x, y + 1);
        }

        // Key tiny sky pockets enclosed inside upper lattice spires (Eiffel Tower, Tokyo Tower)
        const maxLatticeY = Math.floor(h * latticeSkyCutoffY);
        for (let y = 0; y < maxLatticeY; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            if (bgMask[idx]) continue;
            const p = idx * 4;
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
            if (dist < 34 && b > r + 14 && b > g + 5) {
              bgMask[idx] = 1;
            }
          }
        }

        // Apply transparency to background mask, edge despill, and compute opaque bounds
        let minX = w;
        let maxX = -1;
        let minY = h;
        let maxY = -1;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            const p = idx * 4;

            if (bgMask[idx]) {
              data[p + 3] = 0;
              continue;
            }

            // Count how many 8-neighbors are background
            let bgNeighbors = 0;
            for (let dy = -1; dy <= 1; dy++) {
              const ny = y + dy;
              if (ny < 0 || ny >= h) continue;
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = x + dx;
                if (nx < 0 || nx >= w) continue;
                if (bgMask[ny * w + nx]) bgNeighbors++;
              }
            }

            if (bgNeighbors > 0) {
              const r = data[p];
              const g = data[p + 1];
              const b = data[p + 2];
              const dist = Math.hypot(r - bgR, g - bgG, b - bgB);

              // Smooth alpha feather on sky-blended edge pixels
              if (dist < 66 && b > r + 8) {
                const factor = Math.max(0, Math.min(1, (dist - 22) / 44));
                data[p + 3] = Math.round(255 * factor);
              } else if (bgNeighbors >= 4) {
                data[p + 3] = 215;
              }

              // Subtle blue-fringe despill on silhouette edge so dark/night skies stay crisp
              if (b > g + 6 && b > r + 10) {
                const neutralCap = Math.round((r + g) * 0.5 + 8);
                data[p + 2] = Math.round(b * 0.45 + neutralCap * 0.55);
              }
            }

            if (data[p + 3] > 48) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        // Re-frame the matted island into a crisp 1024x1024 transparent PNG so every city
        // fills the stage generously with balanced breathing room on all sides
        let outputCanvas: HTMLCanvasElement = canvas;
        let transform: DioramaTransform = IDENTITY_TRANSFORM;
        let contentBox: DioramaCutoutResult['contentBox'];

        if (maxX >= minX && maxY >= minY) {
          const finalDim = maxDim;
          const marginLeft = Math.round(finalDim * 0.045);
          const marginRight = Math.round(finalDim * 0.045);
          const marginTop = Math.round(finalDim * 0.04);
          const marginBottom = Math.round(finalDim * 0.045);

          const availW = finalDim - marginLeft - marginRight;
          const availH = finalDim - marginTop - marginBottom;
          const islandW = maxX - minX + 1;
          const islandH = maxY - minY + 1;

          const fitScale = Math.min(1.25, availW / islandW, availH / islandH);
          const scaledW = islandW * fitScale;
          const scaledH = islandH * fitScale;

          const drawBoxX = marginLeft + (availW - scaledW) * 0.5;
          const drawBoxY = marginTop + (availH - scaledH) * 0.5;

          const reframedCanvas = document.createElement('canvas');
          reframedCanvas.width = finalDim;
          reframedCanvas.height = finalDim;
          const reframedCtx = reframedCanvas.getContext('2d');

          if (reframedCtx) {
            reframedCtx.imageSmoothingEnabled = true;
            reframedCtx.imageSmoothingQuality = 'high';
            reframedCtx.drawImage(
              canvas,
              minX,
              minY,
              islandW,
              islandH,
              drawBoxX,
              drawBoxY,
              scaledW,
              scaledH
            );
            outputCanvas = reframedCanvas;
            transform = {
              offsetX: (drawBoxX - minX * fitScale) / finalDim,
              offsetY: (drawBoxY - minY * fitScale) / finalDim,
              scaleX: (w * fitScale) / finalDim,
              scaleY: (h * fitScale) / finalDim,
            };
            contentBox = {
              width: scaledW / finalDim,
              height: scaledH / finalDim,
            };
          }
        }

        outputCanvas.toBlob(
          (blob) => {
            if (blob) {
              const objectUrl = URL.createObjectURL(blob);
              const result: DioramaCutoutResult = { url: objectUrl, transform, contentBox };
              cutoutCache.set(imageUrl, result);
              resolve(result);
            } else {
              const fallbackDataUrl = outputCanvas.toDataURL('image/png');
              const result: DioramaCutoutResult = { url: fallbackDataUrl, transform, contentBox };
              cutoutCache.set(imageUrl, result);
              resolve(result);
            }
          },
          'image/png'
        );
      } catch {
        resolve({ url: imageUrl, transform: IDENTITY_TRANSFORM });
      }
    };

    img.onerror = () => {
      resolve({ url: imageUrl, transform: IDENTITY_TRANSFORM });
    };

    img.src = imageUrl;
  }).finally(() => {
    inflightCache.delete(imageUrl);
  });

  inflightCache.set(imageUrl, job);
  return job;
}

const decodedUrlCache = new Set<string>();

/**
 * Extracts (or reuses cached) transparent diorama cutout and pre-decodes the
 * resulting image bitmap so swapping cities paints cleanly in a single frame.
 */
export async function prepareDioramaCutout(
  imageUrl: string,
  latticeSkyCutoffY = 0.35
): Promise<DioramaCutoutResult> {
  const result = await extractDioramaCutout(imageUrl, latticeSkyCutoffY);
  if (decodedUrlCache.has(result.url)) {
    return result;
  }

  await new Promise<void>((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined).finally(() => {
          decodedUrlCache.add(result.url);
          resolve();
        });
      } else {
        decodedUrlCache.add(result.url);
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = result.url;
  });

  return result;
}
