import React, { useEffect, useRef } from 'react';
import { useLocalPreferences } from '../hooks/useLocalPreferences';

interface AudioVisualizerProps {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  accentRgb?: string | null;
  bars?: number;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Visualizador de espectro ligero en <canvas> (0 librerías, 0 re-renders por frame).
 * Se pausa automáticamente cuando `!isPlaying` o cuando `prefers-reduced-motion` está activo.
 */
export function AudioVisualizer({
  audioRef,
  isPlaying,
  isMuted,
  volume,
  accentRgb,
  bars = 16,
  width = 160,
  height = 28,
  className = '',
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isEffectiveReducedMotion } = useLocalPreferences();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const levels = new Float32Array(bars).fill(0.18);
    const barGap = 2.5;
    const barWidth = Math.max(2, (width - barGap * (bars - 1)) / bars);

    const resolveFillStyle = () => {
      if (accentRgb) {
        return `rgba(${accentRgb}, 0.85)`;
      }
      const primary = getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim();
      return primary || '#8b2fc9';
    };

    const drawBars = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = resolveFillStyle();

      for (let i = 0; i < bars; i++) {
        const h = Math.max(3, levels[i] * height);
        const x = i * (barWidth + barGap);
        const y = height - h;
        const radius = Math.min(barWidth / 2, 2);

        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, h, radius);
        ctx.fill();
      }
    };

    // En reduced motion o pausa: un único render estático sobrio y 0 ciclos rAF
    if (isEffectiveReducedMotion || !isPlaying) {
      for (let i = 0; i < bars; i++) {
        const arch = Math.sin(((i + 0.5) / bars) * Math.PI);
        levels[i] = isPlaying ? 0.25 + arch * 0.45 : 0.14 + arch * 0.12;
      }
      drawBars();
      return;
    }

    let rafId = 0;
    const gain = isMuted ? 0.12 : Math.max(0.25, volume);

    const tick = (now: number) => {
      const audioTime = audioRef.current?.currentTime ?? now / 1000;
      const t = audioTime * 5.2 + now * 0.0025;

      for (let i = 0; i < bars; i++) {
        const norm = (i + 0.5) / bars;
        const envelope = 0.45 + 0.55 * Math.sin(norm * Math.PI);
        const wave =
          0.5 +
          0.26 * Math.sin(t * 1.3 + i * 0.65) +
          0.18 * Math.cos(t * 2.1 - i * 0.9) +
          0.12 * Math.sin(t * 3.4 + i * 1.4);

        const target = Math.min(1, Math.max(0.14, wave * envelope * gain));
        levels[i] += (target - levels[i]) * 0.24;
      }

      drawBars();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    audioRef,
    isPlaying,
    isMuted,
    volume,
    accentRgb,
    bars,
    width,
    height,
    isEffectiveReducedMotion,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ width: `${width}px`, height: `${height}px` }}
      className={`block shrink-0 ${className}`}
    />
  );
}
