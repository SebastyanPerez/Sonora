import { useEffect, useRef } from 'react';
import { useLocalPreferences } from '../../hooks/useLocalPreferences';

interface RealityBreachProps {
  onComplete: () => void;
}

export function RealityBreach({ onComplete }: RealityBreachProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isEffectiveReducedMotion } = useLocalPreferences();

  useEffect(() => {
    // Respetar estrictamente prefers-reduced-motion y el switch de accesibilidad
    if (isEffectiveReducedMotion) {
      onComplete();
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      onComplete();
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      onComplete();
      return;
    }

    let animationFrameId: number;

    const renderFrame = () => {
      if (video.ended) return;

      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = frame.data;

        for (let i = 0; i < data.length; i += 4) {
          if (data[i] < 40 && data[i + 1] < 40 && data[i + 2] < 40) {
            data[i + 3] = 0;
          }
        }
        ctx.putImageData(frame, 0, 0);
      }

      animationFrameId = requestAnimationFrame(renderFrame);
    };

    renderFrame();

    video.play().catch(() => {
      onComplete();
    });

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isEffectiveReducedMotion, onComplete]);

  if (isEffectiveReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden pointer-events-none animate-breach-enter"
    >
      <div className="absolute inset-0 bg-black/55" />

      <video
        ref={videoRef}
        src="/miguel.mp4"
        className="absolute opacity-0 pointer-events-none"
        muted
        playsInline
        onEnded={onComplete}
        onError={onComplete}
      />

      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover relative z-20"
      />
    </div>
  );
}
