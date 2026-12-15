import { useEffect, useState } from 'react';

const MAX_COLOR_CACHE = 200;
const colorCache = new Map<string, string | null>();

function setBoundedColorCache(key: string, value: string | null) {
  if (colorCache.size >= MAX_COLOR_CACHE) {
    const oldestKey = colorCache.keys().next().value;
    if (oldestKey !== undefined) {
      colorCache.delete(oldestKey);
    }
  }
  colorCache.set(key, value);
}

/**
 * Extrae un color ambiental dominante de una carátula usando un canvas 8x8 fuera de pantalla.
 * Se ejecuta una sola vez por URL y cachea el resultado en memoria; si CORS bloquea la lectura,
 * retorna null para degradar limpiamente al color primario del tema.
 */
export function useAmbientColor(imageUrl?: string | null): string | null {
  const [rgb, setRgb] = useState<string | null>(() => {
    if (!imageUrl) return null;
    return colorCache.get(imageUrl) ?? null;
  });

  useEffect(() => {
    if (!imageUrl) {
      setRgb(null);
      return;
    }

    if (colorCache.has(imageUrl)) {
      setRgb(colorCache.get(imageUrl) ?? null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 8;
        canvas.height = 8;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          setBoundedColorCache(imageUrl, null);
          setRgb(null);
          return;
        }

        ctx.drawImage(img, 0, 0, 8, 8);
        const { data } = ctx.getImageData(0, 0, 8, 8);

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let weightSum = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = max === 0 ? 0 : (max - min) / max;
          const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Evitar negros puros y blancos lavados; priorizar tonos con presencia cromática
          if (luma < 0.12 || luma > 0.9) continue;
          const weight = 0.25 + sat * 1.5;
          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          weightSum += weight;
        }

        const result =
          weightSum > 0
            ? `${Math.round(rSum / weightSum)}, ${Math.round(
                gSum / weightSum
              )}, ${Math.round(bSum / weightSum)}`
            : null;

        setBoundedColorCache(imageUrl, result);
        if (!cancelled) setRgb(result);
      } catch {
        // Canvas tainted por CORS: degradar sin errores en consola
        setBoundedColorCache(imageUrl, null);
        if (!cancelled) setRgb(null);
      }
    };

    img.onerror = () => {
      setBoundedColorCache(imageUrl, null);
      if (!cancelled) setRgb(null);
    };

    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return rgb;
}
