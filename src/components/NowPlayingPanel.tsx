import { Disc3, Heart, ListMusic, Mic2, Pause, Play } from 'lucide-react';
import React, { useState } from 'react';
import { useAmbientColor } from '../hooks/useAmbientColor';
import {
  getCanonicalTrackId,
  Track,
  useMusic,
  usePlayerStore,
} from '../store/musicStore';
import { AddToPlaylistPopover } from './AddToPlaylistPopover';
import { LyricsPanel } from './LyricsPanel';
import { NowPlayingArtwork, PlayerSkinSwitcher } from './NowPlayingSkin';
import { Button } from './ui/button';
import { EqualizerBars, triggerHeartPulse } from './ui/motion-primitives';

interface NowPlayingPanelProps {
  onNavigate: (view: string) => void;
}

function formatDurationMs(ms?: number): string {
  if (!ms || !Number.isFinite(ms)) return '0:30';
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function NowPlayingPanel({ onNavigate }: NowPlayingPanelProps) {
  const { likedIds, toggleTrackLike } = useMusic();
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const queue = usePlayerStore((s) => s.queue);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const [activePanelTab, setActivePanelTab] = useState<'queue' | 'lyrics'>('queue');

  const coverUrl =
    currentTrack?.album?.images?.[0]?.url || currentTrack?.image_url || '';
  const ambientRgb = useAmbientColor(coverUrl);

  const currentId = currentTrack ? getCanonicalTrackId(currentTrack) : '';
  const isLiked = currentId ? likedIds.has(currentId) : false;

  const handleLike = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!currentTrack) return;
    const btn = e.currentTarget;
    const liked = await toggleTrackLike(currentTrack);
    if (liked) triggerHeartPulse(btn);
  };

  const handleQueuePick = (track: Track) => {
    const id = getCanonicalTrackId(track);
    if (currentId === id) {
      togglePlay();
    } else {
      playTrack(track, queue);
    }
  };

  return (
    <aside
      aria-label="Reproducción actual y cola"
      className="hidden xl:flex w-80 shrink-0 flex-col h-full border-l border-border bg-sidebar overflow-hidden relative"
    >
      {currentTrack ? (
        <div className="flex flex-col h-full overflow-y-auto scrollbar-thin pb-28">
          {/* Bloque protagonista de la pista actual */}
          <div className="relative p-5 space-y-4 border-b border-border">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-400 ease-out"
              style={{
                background: ambientRgb
                  ? `radial-gradient(circle at 50% 0%, rgba(${ambientRgb}, 0.2), transparent 75%)`
                  : 'radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--brand) 12%, transparent), transparent 75%)',
              }}
            />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Sonando ahora
                  </span>
                  <EqualizerBars playing={isPlaying} />
                </div>
                <PlayerSkinSwitcher />
              </div>

              <NowPlayingArtwork
                coverUrl={coverUrl}
                trackName={currentTrack.name}
                artistLabel={
                  currentTrack.artists?.map((a) => a.name).join(', ') ||
                  currentTrack.artist ||
                  'Artista'
                }
                isPlaying={isPlaying}
                ambientRgb={ambientRgb}
              />

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-foreground truncate">
                    {currentTrack.name}
                  </h2>
                  <p className="text-xs text-muted-foreground truncate">
                    {currentTrack.artists?.map((a) => a.name).join(', ') ||
                      currentTrack.artist ||
                      'Artista'}
                  </p>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={
                      isLiked ? 'Quitar de favoritos' : 'Añadir a favoritos'
                    }
                    aria-pressed={isLiked}
                    onClick={handleLike}
                    className={`size-9 ${
                      isLiked ? 'text-brand' : 'text-muted-foreground'
                    }`}
                  >
                    <Heart
                      className={`size-4 ${isLiked ? 'fill-current' : ''}`}
                    />
                  </Button>
                  <AddToPlaylistPopover track={currentTrack} />
                </div>
              </div>
            </div>
          </div>

          {/* Pestañas contextuales: Cola vs Letras sincronizadas */}
          <div className="p-4 space-y-3 flex-1">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-muted/70 border border-border/60">
              <button
                type="button"
                onClick={() => setActivePanelTab('queue')}
                className={`inline-flex items-center justify-center gap-1.5 h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activePanelTab === 'queue'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <ListMusic className="size-3.5" />
                <span>Cola</span>
                <span className="tabular-nums opacity-70">({queue.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePanelTab('lyrics')}
                className={`inline-flex items-center justify-center gap-1.5 h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activePanelTab === 'lyrics'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Mic2 className="size-3.5" />
                <span>Letras</span>
              </button>
            </div>

            {activePanelTab === 'lyrics' ? (
              <LyricsPanel track={currentTrack} ambientRgb={ambientRgb} />
            ) : (
            <div className="space-y-1">
              {queue.slice(0, 10).map((track, idx) => {
                const id = getCanonicalTrackId(track);
                const isActive = id === currentId;
                const thumb =
                  track.album?.images?.[0]?.url || track.image_url || '';
                const artist =
                  track.artists?.map((a) => a.name).join(', ') ||
                  track.artist ||
                  'Artista';

                return (
                  <button
                    key={`${id}-${idx}`}
                    type="button"
                    onClick={() => handleQueuePick(track)}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isActive
                        ? 'bg-accent text-foreground'
                        : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                    }`}
                  >
                    <div className="relative size-9 rounded-md overflow-hidden bg-muted shrink-0">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Disc3 className="size-3.5 text-muted-foreground" />
                        </div>
                      )}
                      {isActive && (
                        <span className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          {isPlaying ? (
                            <Pause className="size-3 fill-white text-white" />
                          ) : (
                            <Play className="size-3 fill-white text-white ml-0.5" />
                          )}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-semibold truncate ${
                          isActive ? 'text-brand' : 'text-foreground'
                        }`}
                      >
                        {track.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {artist}
                      </p>
                    </div>

                    <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                      {formatDurationMs(track.duration_ms)}
                    </span>
                  </button>
                );
              })}
            </div>
            )}
          </div>
        </div>
      ) : (
        /* Estado en reposo útil y compacto */
        <div className="p-5 flex flex-col justify-between h-full">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <ListMusic className="size-4" />
              <span>Cola de reproducción</span>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <p className="font-display text-base font-bold text-foreground">
                Listo para escuchar
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Elige cualquier canción del inicio o pulsa el buscador rápido para empezar una sesión.
              </p>
              <Button
                size="sm"
                className="rounded-full w-full font-semibold"
                onClick={() => onNavigate('search')}
              >
                Explorar catálogo
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card/60 p-4 space-y-2 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Atajos rápidos</p>
            <div className="flex items-center justify-between">
              <span>Búsqueda rápida</span>
              <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                Ctrl K
              </kbd>
            </div>
            <div className="flex items-center justify-between">
              <span>Reproducir / Pausar</span>
              <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                Espacio
              </kbd>
            </div>
            <div className="flex items-center justify-between">
              <span>Silenciar</span>
              <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                M
              </kbd>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
