/**
 * Extracts a clean transparent PNG cutout from a 3D miniature diorama rendered
 * on a solid studio sky-blue backdrop (#CBE0F7). Uses exterior BFS flood-fill
 * so interior water, glass towers, and white limestone landmarks remain intact,
 * followed by selective upper-sky lattice keying (for Eiffel/Tokyo Tower) and
 * anti-aliased edge despill for halo-free blending over dark/night skies.
 */

const cutoutCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

export function getCachedCutout(url: string): string | undefined {
  return cutoutCache.get(url);
}

export async function extractDioramaCutout(
  imageUrl: string,
  latticeSkyCutoffY = 0.35
): Promise<string> {
  const existing = cutoutCache.get(imageUrl);
  if (existing) return existing;

  const inflight = inflightCache.get(imageUrl);
  if (inflight) return inflight;

  const job = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      try {
        const maxDim = 1024;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(imageUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Sample average backdrop RGB from the 4 corners (inset by 4px)
        const sampleCoords = [
          [4, 4],
          [w - 5, 4],
          [4, h - 5],
          [w - 5, h - 5],
          [Math.floor(w * 0.5), 4],
          [4, Math.floor(h * 0.25)],
        ];
        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        for (const [sx, sy] of sampleCoords) {
          const i = (sy * w + sx) * 4;
          bgR += data[i];
          bgG += data[i + 1];
          bgB += data[i + 2];
        }
        bgR /= sampleCoords.length;
        bgG /= sampleCoords.length;
        bgB /= sampleCoords.length;

        const total = w * h;
        const bgMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isBackgroundCandidate = (idx: number, x: number, y: number): boolean => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];

          const dr = r - bgR;
          const dg = g - bgG;
          const db = b - bgB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);

          // Primary uniform sky-blue backdrop match
          if (dist < 38 && b > r + 10) {
            return true;
          }

          // Soft blue-tinted studio ground cast shadow on the lower-right backdrop
          // Strict periwinkle-blue signature (b > g > r, b - g >= 16, b - r >= 30, bright enough to never touch stone/water)
          if (
            x > w * 0.48 &&
            y > h * 0.42 &&
            b > g + 15 &&
            b > r + 32 &&
            g > r + 12 &&
            r > 110 &&
            b > 175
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
            if (dist < 24 && b > r + 14) {
              bgMask[idx] = 1;
            }
          }
        }

        // Apply transparency to background mask and smooth 2px anti-aliased fringe despill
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
              if (dist < 62 && b > r + 8) {
                const factor = Math.max(0, Math.min(1, (dist - 22) / 40));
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
          }
        }

        ctx.putImageData(imageData, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const objectUrl = URL.createObjectURL(blob);
              cutoutCache.set(imageUrl, objectUrl);
              resolve(objectUrl);
            } else {
              const fallbackDataUrl = canvas.toDataURL('image/png');
              cutoutCache.set(imageUrl, fallbackDataUrl);
              resolve(fallbackDataUrl);
            }
          },
          'image/png'
        );
      } catch {
        resolve(imageUrl);
      }
    };

    img.onerror = () => {
      resolve(imageUrl);
    };

    img.src = imageUrl;
  });

  inflightCache.set(imageUrl, job);
  return job;
}
