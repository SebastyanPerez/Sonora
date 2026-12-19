import { useQuery } from '@tanstack/react-query';
import { Download, Minus, Music2, Plus, RotateCcw, Sparkles } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { musicApi } from '../api/client';
import { useLocalPreferences } from '../hooks/useLocalPreferences';
import { Track, usePlayerStore } from '../store/playerStore';
import { Button } from './ui/button';

interface LyricsPanelProps {
  track: Track;
  ambientRgb?: string | null;
  compact?: boolean;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function downloadLyricCard(
  quoteLines: string[],
  trackName: string,
  artistName: string,
  ambientRgb?: string | null
) {
  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fondo editorial con tinte ambiental de la carátula
  ctx.fillStyle = '#0a0a0b';
  ctx.fillRect(0, 0, size, size);

  const glowColor = ambientRgb || '255, 90, 31';
  const grad = ctx.createRadialGradient(size * 0.25, size * 0.18, 40, size * 0.5, size * 0.5, size * 0.85);
  grad.addColorStop(0, `rgba(${glowColor}, 0.34)`);
  grad.addColorStop(0.55, `rgba(${glowColor}, 0.10)`);
  grad.addColorStop(1, 'rgba(10, 10, 11, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Marco editorial sutil
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(48, 48, size - 96, size - 96, 36);
  ctx.stroke();

  // Encabezado Sonora
  ctx.fillStyle = `rgb(${glowColor})`;
  ctx.beginPath();
  ctx.arc(104, 116, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('SONORA · LYRIC CARD', 128, 124);

  // Frase seleccionada
  ctx.fillStyle = '#fafafa';
  ctx.font = '700 54px system-ui, -apple-system, sans-serif';
  const wrapped: string[] = [];
  for (const line of quoteLines.slice(0, 4)) {
    wrapped.push(...wrapCanvasText(ctx, line, size - 208));
  }

  const lineHeight = 72;
  const visibleLines = wrapped.slice(0, 7);
  const startY = Math.max(240, (size - visibleLines.length * lineHeight) / 2);

  visibleLines.forEach((line, i) => {
    ctx.fillText(line, 104, startY + i * lineHeight);
  });

  // Pie con título y artista
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.moveTo(104, size - 200);
  ctx.lineTo(size - 104, size - 200);
  ctx.stroke();

  ctx.fillStyle = '#fafafa';
  ctx.font = '700 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(trackName.slice(0, 42), 104, size - 140);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(artistName.slice(0, 48), 104, size - 98);

  const link = document.createElement('a');
  const safeFile = trackName.toLowerCase().replace(/[^a-z0-9]+/gi, '-').slice(0, 32) || 'sonora-lyric';
  link.download = `${safeFile}-card.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function LyricsPanel({
  track,
  ambientRgb,
  compact = false,
}: LyricsPanelProps) {
  const currentTime = usePlayerStore((s) => s.currentTime);
  const { isEffectiveReducedMotion } = useLocalPreferences();

  const [offsetMs, setOffsetMs] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const activeLineRef = useRef<HTMLButtonElement | null>(null);

  const artistName =
    track.artists?.[0]?.name ||
    track.artist ||
    '';
  const albumName = track.album?.name || '';
  const durationSec = track.duration_ms ? Math.round(track.duration_ms / 1000) : undefined;

  useEffect(() => {
    setOffsetMs(0);
    setSelectedIndex(null);
  }, [track.id, track.name]);

  const lyricsQuery = useQuery({
    queryKey: ['lyrics', track.name.toLowerCase(), artistName.toLowerCase()],
    queryFn: () => musicApi.getLyrics(track.name, artistName, albumName, durationSec),
    enabled: Boolean(track.name && artistName),
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });

  const data = lyricsQuery.data;
  const lines = data?.lines || [];

  const activeIndex = useMemo(() => {
    if (!data?.synced || lines.length === 0) return -1;
    const adjustedMs = currentTime * 1000 + offsetMs;
    let idx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].time_ms <= adjustedMs) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [data?.synced, lines, currentTime, offsetMs]);

  useEffect(() => {
    if (activeIndex >= 0 && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: isEffectiveReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex, isEffectiveReducedMotion]);

  const handleShareCard = () => {
    let quoteLines: string[] = [];
    if (lines.length > 0) {
      const baseIdx = selectedIndex !== null ? selectedIndex : Math.max(0, activeIndex);
      quoteLines = lines.slice(baseIdx, baseIdx + 3).map((l) => l.text);
    } else if (data?.plain_lyrics) {
      quoteLines = data.plain_lyrics
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 3);
    }

    if (quoteLines.length === 0) {
      toast.info('No hay texto de letra disponible para generar la tarjeta.');
      return;
    }

    downloadLyricCard(
      quoteLines,
      track.name,
      track.artists?.map((a) => a.name).join(', ') || artistName || 'Artista',
      ambientRgb
    );
    toast.success('Tarjeta de letra descargada en PNG.');
  };

  if (lyricsQuery.isLoading) {
    return (
      <div className="space-y-2.5 p-2" aria-busy="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-4 rounded bg-muted animate-pulse"
            style={{ width: `${62 + (i % 3) * 14}%` }}
          />
        ))}
      </div>
    );
  }

  if (lyricsQuery.isError) {
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-center space-y-2">
        <p className="text-xs text-muted-foreground">
          No se pudo consultar el servicio de letras.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => lyricsQuery.refetch()}
        >
          Reintentar
        </Button>
      </div>
    );
  }

  if (!data?.found) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-center space-y-2">
        <Music2 className="size-6 text-muted-foreground mx-auto" />
        <p className="text-xs font-medium text-foreground">
          Sin letra sincronizada disponible
        </p>
        <p className="text-[11px] text-muted-foreground">
          LRCLIB aún no tiene letras registradas para esta pista.
        </p>
      </div>
    );
  }

  if (data.instrumental) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-center space-y-1.5">
        <Sparkles className="size-5 text-brand mx-auto" />
        <p className="text-xs font-semibold text-foreground">Pista instrumental</p>
        <p className="text-[11px] text-muted-foreground">
          Disfruta la música sin voz.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Barra compacta de sincronización (offset) y tarjeta compartible */}
      <div className="flex items-center justify-between gap-2 px-1">
        {data.synced ? (
          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-1.5 py-1">
            <button
              type="button"
              aria-label="Adelantar letra 0.25 segundos"
              onClick={() => setOffsetMs((v) => Math.max(-5000, v - 250))}
              className="size-6 inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer"
            >
              <Minus className="size-3" />
            </button>
            <span className="text-[11px] font-mono tabular-nums text-muted-foreground min-w-[44px] text-center">
              {offsetMs >= 0 ? `+${(offsetMs / 1000).toFixed(2)}s` : `${(offsetMs / 1000).toFixed(2)}s`}
            </span>
            <button
              type="button"
              aria-label="Atrasar letra 0.25 segundos"
              onClick={() => setOffsetMs((v) => Math.min(5000, v + 250))}
              className="size-6 inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer"
            >
              <Plus className="size-3" />
            </button>
            {offsetMs !== 0 && (
              <button
                type="button"
                aria-label="Restablecer sincronización"
                onClick={() => setOffsetMs(0)}
                className="size-6 inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-3" />
              </button>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-muted-foreground">Letra estándar</span>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleShareCard}
          className="h-7 px-2.5 text-xs gap-1.5"
        >
          <Download className="size-3.5" />
          Tarjeta
        </Button>
      </div>

      {/* Cuerpo scrollable de líneas sincronizadas o texto plano */}
      <div
        className={`${
          compact ? 'max-h-56' : 'max-h-[340px]'
        } overflow-y-auto scrollbar-thin space-y-1.5 pr-1`}
      >
        {data.synced && lines.length > 0 ? (
          lines.map((line, index) => {
            const isCurrent = index === activeIndex;
            const isSelected = index === selectedIndex;
            return (
              <button
                key={`${line.time_ms}-${index}`}
                ref={isCurrent ? activeLineRef : null}
                type="button"
                onClick={() => setSelectedIndex(isSelected ? null : index)}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm leading-snug transition-colors duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isCurrent
                    ? 'text-foreground font-semibold bg-brand/12 border-l-2 border-brand'
                    : isSelected
                    ? 'text-foreground bg-accent'
                    : 'text-muted-foreground/80 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/50'
                }`}
              >
                {line.text}
              </button>
            );
          })
        ) : (
          <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed px-2">
            {data.plain_lyrics}
          </p>
        )}
      </div>
    </div>
  );
}
