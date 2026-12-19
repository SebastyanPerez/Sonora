import { Disc3, Frame, LayoutGrid } from 'lucide-react';
import React from 'react';
import { PlayerSkin, useLocalPreferences } from '../hooks/useLocalPreferences';

interface NowPlayingArtworkProps {
  coverUrl: string;
  trackName: string;
  artistLabel: string;
  isPlaying: boolean;
  ambientRgb?: string | null;
  sizeClass?: string;
}

const SKIN_OPTIONS: { id: PlayerSkin; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'editorial', label: 'Editorial', icon: LayoutGrid },
  { id: 'vinyl', label: 'Vinilo', icon: Disc3 },
  { id: 'poster', label: 'Poster', icon: Frame },
];

export function PlayerSkinSwitcher({ className = '' }: { className?: string }) {
  const { preferences, updatePreference } = useLocalPreferences();
  const activeSkin = preferences.playerSkin || 'editorial';

  return (
    <div
      role="radiogroup"
      aria-label="Estilo visual del reproductor"
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-muted/75 border border-border/70 ${className}`}
    >
      {SKIN_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const selected = activeSkin === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`Vista ${opt.label}`}
            title={`Vista ${opt.label}`}
            onClick={() => updatePreference('playerSkin', opt.id)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              selected
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground'
            }`}
          >
            <Icon className="size-3" />
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function NowPlayingArtwork({
  coverUrl,
  trackName,
  artistLabel,
  isPlaying,
  ambientRgb,
  sizeClass = 'w-full',
}: NowPlayingArtworkProps) {
  const { preferences } = useLocalPreferences();
  const skin = preferences.playerSkin || 'editorial';

  if (skin === 'vinyl') {
    return (
      <div className={`aspect-square ${sizeClass} mx-auto flex items-center justify-center p-2`}>
        <div
          data-paused={isPlaying ? 'false' : 'true'}
          className="vinyl-disc relative w-full h-full rounded-full bg-[#0e0e11] border border-white/15 shadow-xl flex items-center justify-center overflow-hidden"
        >
          {/* Surcos sutiles de vinilo */}
          <div aria-hidden="true" className="vinyl-grooves absolute inset-0 rounded-full" />
          {/* Brillo diagonal sutil */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full"
            style={{
              background: ambientRgb
                ? `conic-gradient(from 45deg, transparent 0deg, rgba(${ambientRgb}, 0.18) 40deg, transparent 90deg, transparent 180deg, rgba(255,255,255,0.08) 220deg, transparent 270deg)`
                : 'conic-gradient(from 45deg, transparent 0deg, rgba(255,90,31,0.16) 40deg, transparent 90deg, transparent 180deg, rgba(255,255,255,0.08) 220deg, transparent 270deg)',
            }}
          />
          {/* Etiqueta central con la portada */}
          <div className="relative z-10 w-[56%] h-[56%] rounded-full overflow-hidden border-2 border-black/70 shadow-md bg-muted">
            {coverUrl ? (
              <img
                src={coverUrl}
                alt={trackName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <Disc3 className="size-10" />
              </div>
            )}
          </div>
          {/* Eje central */}
          <div
            aria-hidden="true"
            className="absolute z-20 size-4 rounded-full bg-[#0a0a0b] border-2 border-white/30"
          />
        </div>
      </div>
    );
  }

  if (skin === 'poster') {
    return (
      <div
        className={`relative aspect-[4/5] ${sizeClass} mx-auto rounded-2xl overflow-hidden border border-border bg-muted shadow-lg`}
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={trackName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <Disc3 className="size-14" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 space-y-0.5 text-left">
          <span className="inline-block text-[10px] font-mono uppercase tracking-wider text-white/70">
            Sonora Poster
          </span>
          <p className="font-display text-lg font-extrabold text-white leading-tight line-clamp-2">
            {trackName}
          </p>
          <p className="text-xs text-white/75 truncate">{artistLabel}</p>
        </div>
      </div>
    );
  }

  // Modo Editorial (por defecto)
  return (
    <div
      className={`aspect-square ${sizeClass} mx-auto rounded-xl overflow-hidden border border-border bg-muted shadow-md`}
    >
      {coverUrl ? (
        <img
          src={coverUrl}
          alt={trackName}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
          <Disc3 className="size-12" />
        </div>
      )}
    </div>
  );
}
