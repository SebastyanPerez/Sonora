import * as React from 'react';

export function EqualizerBars({
  playing,
  className = '',
}: {
  playing: boolean;
  className?: string;
}) {
  return (
    <span
      aria-label={playing ? 'Reproduciendo' : 'En pausa'}
      data-paused={playing ? 'false' : 'true'}
      className={`inline-flex items-end gap-[2px] h-3.5 w-3.5 shrink-0 ${className}`}
    >
      <span className="eq-bar w-[3px] h-full rounded-full bg-primary" />
      <span className="eq-bar w-[3px] h-full rounded-full bg-primary" />
      <span className="eq-bar w-[3px] h-full rounded-full bg-primary" />
    </span>
  );
}

/**
 * Pulso puntual en compositor GPU vía WAAPI (0 KB librerías externas).
 * Se omite cuando prefers-reduced-motion o el switch de accesibilidad están activos.
 */
export function triggerHeartPulse(el: HTMLElement | null) {
  if (!el || typeof el.animate !== 'function') return;
  const rootReduced =
    document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  if (rootReduced) return;

  el.animate(
    [
      { transform: 'scale(0.88)' },
      { transform: 'scale(1.14)' },
      { transform: 'scale(1)' },
    ],
    {
      duration: 220,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    }
  );
}
