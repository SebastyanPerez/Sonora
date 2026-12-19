import {
  ChevronUp,
  Disc3,
  Heart,
  Mic2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { musicApi } from '../api/client';
import {
  getCanonicalTrackId,
  useMusic,
  usePlayerStore,
} from '../store/musicStore';
import { useAmbientColor } from '../hooks/useAmbientColor';
import { AddToPlaylistPopover } from './AddToPlaylistPopover';
import { AudioVisualizer } from './AudioVisualizer';
import { LyricsPanel } from './LyricsPanel';
import { NowPlayingArtwork, PlayerSkinSwitcher } from './NowPlayingSkin';
import { Button } from './ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from './ui/drawer';
import { triggerHeartPulse } from './ui/motion-primitives';
import { Slider } from './ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function MusicPlayer() {
  const { likedIds, toggleTrackLike } = useMusic();
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const volume = usePlayerStore((s) => s.volume);
  const isMuted = usePlayerStore((s) => s.isMuted);
  const isShuffle = usePlayerStore((s) => s.isShuffle);
  const isRepeat = usePlayerStore((s) => s.isRepeat);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const setIsPlaying = usePlayerStore((s) => s.setIsPlaying);
  const setCurrentTrack = usePlayerStore((s) => s.setCurrentTrack);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const setIsMuted = usePlayerStore((s) => s.setIsMuted);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const playNext = usePlayerStore((s) => s.playNext);
  const playPrevious = usePlayerStore((s) => s.playPrevious);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const toggleRepeat = usePlayerStore((s) => s.toggleRepeat);
  const setStoreCurrentTime = usePlayerStore((s) => s.setCurrentTime);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mobileProgressBarRef = useRef<HTMLDivElement | null>(null);
  const retriedPreviewRef = useRef<Set<string>>(new Set());
  const refreshingPreviewRef = useRef(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [showMobileLyrics, setShowMobileLyrics] = useState(false);

  const trackId = currentTrack ? getCanonicalTrackId(currentTrack) : '';
  const isLiked = trackId ? likedIds.has(trackId) : false;

  const syncMobileProgressBar = (time: number, total: number) => {
    if (!mobileProgressBarRef.current) return;
    const ratio = total > 0 ? Math.min(1, Math.max(0, time / total)) : 0;
    // Escritura directa al DOM en transform: scaleX() -> 0 Layout, 0 Paint, GPU compositor
    mobileProgressBarRef.current.style.transform = `scaleX(${ratio})`;
  };

  useEffect(() => {
    setCurrentTime(0);
    setStoreCurrentTime(0);
    setDuration(30);
    syncMobileProgressBar(0, 30);
  }, [trackId, setStoreCurrentTime]);

  const tryRefreshExpiredPreview = useCallback(async () => {
    if (!currentTrack || currentTrack.isLocal || !trackId) return;
    if (refreshingPreviewRef.current) return;

    if (retriedPreviewRef.current.has(trackId)) {
      setIsPlaying(false);
      toast.error(`No se pudo cargar el audio de “${currentTrack.name}”.`);
      return;
    }

    retriedPreviewRef.current.add(trackId);
    refreshingPreviewRef.current = true;
    const artistHint =
      currentTrack.artists?.map((a) => a.name).join(' ') ||
      currentTrack.artist ||
      '';

    try {
      const fresh = await musicApi.refreshTrackPreview(
        trackId,
        `${currentTrack.name} ${artistHint}`.trim()
      );
      if (fresh?.preview_url && fresh.preview_url !== currentTrack.preview_url) {
        setCurrentTrack({
          ...currentTrack,
          preview_url: fresh.preview_url,
          duration_ms: currentTrack.duration_ms || fresh.duration_ms,
        });
        setIsPlaying(true);
      } else {
        setIsPlaying(false);
        toast.error(`Vista previa no disponible para “${currentTrack.name}”.`);
      }
    } catch {
      setIsPlaying(false);
      toast.error(`No se pudo refrescar el audio de “${currentTrack.name}”.`);
    } finally {
      refreshingPreviewRef.current = false;
    }
  }, [currentTrack, trackId, setCurrentTrack, setIsPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isPlaying) {
      if (currentTrack.preview_url) {
        audio.play().catch((err) => {
          if (err?.name === 'AbortError') return;
          if (!currentTrack.isLocal && !retriedPreviewRef.current.has(trackId)) {
            void tryRefreshExpiredPreview();
          } else {
            setIsPlaying(false);
          }
        });
      } else if (!currentTrack.isLocal && !retriedPreviewRef.current.has(trackId)) {
        void tryRefreshExpiredPreview();
      } else {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack, trackId, setIsPlaying, tryRefreshExpiredPreview]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const handleLikeClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!currentTrack) return;
    const btn = e.currentTarget;
    const liked = await toggleTrackLike(currentTrack);
    if (liked) {
      triggerHeartPulse(btn);
    }
  };

  const handleSeek = (vals: number[]) => {
    const nextTime = vals[0] ?? 0;
    setCurrentTime(nextTime);
    setStoreCurrentTime(nextTime);
    syncMobileProgressBar(nextTime, duration || 30);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  const handleEnded = () => {
    if (isRepeat && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => setIsPlaying(false));
      return;
    }
    setIsPlaying(false);
    playNext();
  };

  const coverUrl =
    currentTrack?.album?.images?.[0]?.url || currentTrack?.image_url || '';
  const ambientRgb = useAmbientColor(coverUrl);

  if (!currentTrack) return null;

  const artistLabel =
    currentTrack.artists?.map((a) => a.name).join(', ') ||
    currentTrack.artist ||
    'Artista';

  return (
    <>
      <footer
        aria-label="Reproductor de música"
        className="fixed bottom-[78px] left-3 right-3 rounded-2xl border border-border shadow-lg overflow-hidden z-40 surface-panel md:bottom-0 md:left-0 md:right-0 md:rounded-none md:border-x-0 md:border-b-0 md:border-t md:shadow-none md:overflow-visible md:z-50"
      >
        <audio
          ref={audioRef}
          src={currentTrack.preview_url || ''}
          onTimeUpdate={() => {
            if (audioRef.current) {
              const t = audioRef.current.currentTime;
              const d = Number.isFinite(audioRef.current.duration)
                ? audioRef.current.duration
                : duration;
              setCurrentTime(t);
              setStoreCurrentTime(t);
              syncMobileProgressBar(t, d);
            }
          }}
          onLoadedMetadata={() => {
            if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
              const d = audioRef.current.duration;
              setDuration(d);
              syncMobileProgressBar(audioRef.current.currentTime, d);
            }
          }}
          onEnded={handleEnded}
          onError={() => {
            if (currentTrack && !currentTrack.isLocal && isPlaying) {
              void tryRefreshExpiredPreview();
            }
          }}
        />

        {/* Vista Móvil (390px): Barra de progreso composite-only (scaleX) + abrir Now Playing Sheet */}
        <div className="md:hidden relative">
          <div className="h-[2px] w-full bg-muted overflow-hidden" aria-hidden="true">
            <div
              ref={mobileProgressBarRef}
              className="h-full w-full bg-brand origin-left"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          <div className="px-3 py-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                setMobileSheetOpen(true);
              }}
              aria-label="Abrir controles completos de reproducción"
              className="flex items-center gap-3 flex-1 min-w-0 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg p-0.5"
            >
              {coverUrl ? (
                <img
                  src={coverUrl}
                  className="size-11 rounded-lg flex-shrink-0 object-cover border border-border"
                  alt={currentTrack.name}
                />
              ) : (
                <div className="size-11 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                  <Disc3 className="size-5 text-muted-foreground" />
                </div>
              )}
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-foreground text-sm font-semibold truncate">
                  {currentTrack.name}
                </span>
                <span className="text-muted-foreground text-xs truncate">
                  {artistLabel}
                </span>
              </div>
              <ChevronUp className="size-4 text-muted-foreground shrink-0" />
            </button>

            <div className="flex items-center gap-0.5 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                aria-label={isLiked ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                aria-pressed={isLiked}
                onClick={handleLikeClick}
                className={`size-10 ${
                  isLiked ? 'text-brand' : 'text-muted-foreground'
                }`}
              >
                <Heart className={`size-5 ${isLiked ? 'fill-current' : ''}`} />
              </Button>
              <Button
                size="icon"
                aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                onClick={togglePlay}
                disabled={!currentTrack.preview_url}
                className="rounded-full size-10 bg-primary text-primary-foreground"
              >
                {isPlaying ? (
                  <Pause className="size-5 fill-current" />
                ) : (
                  <Play className="size-5 fill-current ml-0.5" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Siguiente canción"
                onClick={playNext}
                className="size-10 text-foreground"
              >
                <SkipForward className="size-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Vista Escritorio con Tooltips skipDelayDuration */}
        <TooltipProvider delayDuration={400} skipDelayDuration={300}>
          <div className="hidden md:block px-6 py-3">
            <div className="max-w-screen-2xl mx-auto grid grid-cols-[minmax(240px,1fr)_minmax(340px,1.5fr)_minmax(180px,1fr)] items-center gap-6">
              {/* Canción actual */}
              <div className="flex items-center gap-3 min-w-0">
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    className="size-14 rounded-lg flex-shrink-0 object-cover border border-border"
                    alt={currentTrack.name}
                  />
                ) : (
                  <div className="size-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                    <Disc3 className="size-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <span className="text-foreground font-semibold text-sm truncate">
                    {currentTrack.name}
                  </span>
                  <span className="text-muted-foreground text-xs truncate">
                    {artistLabel}
                  </span>
                  {!currentTrack.preview_url && (
                    <span className="text-destructive text-xs font-medium mt-0.5">
                      Vista previa no disponible
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={
                          isLiked ? 'Quitar de favoritos' : 'Añadir a favoritos'
                        }
                        aria-pressed={isLiked}
                        className={`size-9 ${
                          isLiked ? 'text-brand' : 'text-muted-foreground'
                        }`}
                        onClick={handleLikeClick}
                      >
                        <Heart
                          className={`size-5 ${isLiked ? 'fill-current' : ''}`}
                        />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {isLiked ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                    </TooltipContent>
                  </Tooltip>

                  <AddToPlaylistPopover track={currentTrack} />
                </div>
              </div>

              {/* Controles centrales */}
              <div className="flex flex-col items-center gap-1 w-full max-w-xl justify-self-center">
                <div className="flex items-center gap-2.5">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Reproducción aleatoria"
                        aria-pressed={isShuffle}
                        onClick={toggleShuffle}
                        className={`size-9 ${
                          isShuffle
                            ? 'text-brand bg-brand/10'
                            : 'text-muted-foreground'
                        }`}
                      >
                        <Shuffle className="size-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Aleatorio</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Canción anterior"
                        onClick={playPrevious}
                        className="size-9 text-foreground"
                      >
                        <SkipBack className="size-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Anterior</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                        onClick={togglePlay}
                        disabled={!currentTrack.preview_url}
                        className="size-11 rounded-full bg-primary text-primary-foreground shadow-sm"
                      >
                        {isPlaying ? (
                          <Pause className="size-5 fill-current" />
                        ) : (
                          <Play className="size-5 fill-current ml-0.5" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {isPlaying ? 'Pausar (Espacio)' : 'Reproducir (Espacio)'}
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Siguiente canción"
                        onClick={playNext}
                        className="size-9 text-foreground"
                      >
                        <SkipForward className="size-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Siguiente</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Repetir canción"
                        aria-pressed={isRepeat}
                        onClick={toggleRepeat}
                        className={`size-9 ${
                          isRepeat
                            ? 'text-brand bg-brand/10'
                            : 'text-muted-foreground'
                        }`}
                      >
                        <Repeat className="size-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Repetir pista</TooltipContent>
                  </Tooltip>
                </div>

                <div className="w-full flex items-center gap-3">
                  <span className="text-xs text-muted-foreground tabular-nums w-9 text-right">
                    {formatSeconds(currentTime)}
                  </span>
                  <Slider
                    aria-label="Progreso de la canción"
                    value={[Math.min(currentTime, duration || 30)]}
                    max={duration || 30}
                    step={0.25}
                    onValueChange={handleSeek}
                    className="flex-1"
                  />
                  <span className="text-xs text-muted-foreground tabular-nums w-9">
                    {formatSeconds(duration)}
                  </span>
                </div>
              </div>

              {/* Control de volumen + mini espectro en compositor */}
              <div className="flex items-center gap-3 justify-end">
                <AudioVisualizer
                  audioRef={audioRef}
                  isPlaying={isPlaying}
                  isMuted={isMuted}
                  volume={volume}
                  accentRgb={ambientRgb}
                  bars={10}
                  width={56}
                  height={20}
                  className="hidden lg:block opacity-85"
                />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                      onClick={toggleMute}
                      className="size-9 text-muted-foreground"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="size-5" />
                      ) : (
                        <Volume2 className="size-5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isMuted ? 'Activar sonido (M)' : 'Silenciar (M)'}
                  </TooltipContent>
                </Tooltip>

                <Slider
                  aria-label="Volumen"
                  value={[isMuted ? 0 : Math.round(volume * 100)]}
                  onValueChange={(vals: number[]) => {
                    setIsMuted(false);
                    setVolume((vals[0] ?? 75) / 100);
                  }}
                  max={100}
                  step={1}
                  className="w-28"
                />
              </div>
            </div>
          </div>
        </TooltipProvider>
      </footer>

      {/* Now Playing Bottom Sheet arrastrable con Vaul y tinte ambiental dinámico */}
      <Drawer open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
        <DrawerContent className="md:hidden px-6 pb-8 pt-2 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-64 transition-opacity duration-400 ease-out"
            style={{
              background: ambientRgb
                ? `radial-gradient(circle at 50% 0%, rgba(${ambientRgb}, 0.22), transparent 72%)`
                : 'radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 72%)',
            }}
          />
          <DrawerHeader className="px-0 text-left relative z-10">
            <DrawerTitle className="sr-only">{currentTrack.name}</DrawerTitle>
            <DrawerDescription className="sr-only">
              Controles de reproducción para {currentTrack.name}
            </DrawerDescription>
          </DrawerHeader>

          <div className="space-y-5 relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-muted/80 border border-border">
                <button
                  type="button"
                  onClick={() => setShowMobileLyrics(false)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    !showMobileLyrics
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground'
                  }`}
                >
                  Reproductor
                </button>
                <button
                  type="button"
                  onClick={() => setShowMobileLyrics(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    showMobileLyrics
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground'
                  }`}
                >
                  <Mic2 className="size-3.5" />
                  Letras
                </button>
              </div>
              {!showMobileLyrics && <PlayerSkinSwitcher />}
            </div>

            {showMobileLyrics ? (
              <LyricsPanel
                track={currentTrack}
                ambientRgb={ambientRgb}
                compact
              />
            ) : (
              <>
                <NowPlayingArtwork
                  coverUrl={coverUrl}
                  trackName={currentTrack.name}
                  artistLabel={artistLabel}
                  isPlaying={isPlaying}
                  ambientRgb={ambientRgb}
                  sizeClass="max-w-[232px]"
                />

                <div className="flex justify-center">
                  <AudioVisualizer
                    audioRef={audioRef}
                    isPlaying={isPlaying}
                    isMuted={isMuted}
                    volume={volume}
                    accentRgb={ambientRgb}
                    bars={20}
                    width={200}
                    height={26}
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold text-foreground truncate">
                  {currentTrack.name}
                </h3>
                <p className="text-sm text-muted-foreground truncate">
                  {artistLabel}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={isLiked ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  onClick={handleLikeClick}
                  className={`size-11 ${
                    isLiked ? 'text-brand' : 'text-muted-foreground'
                  }`}
                >
                  <Heart className={`size-5 ${isLiked ? 'fill-current' : ''}`} />
                </Button>
                <AddToPlaylistPopover track={currentTrack} className="size-11" />
              </div>
            </div>

            {/* Seek bar móvil */}
            <div className="space-y-1">
              <Slider
                aria-label="Progreso de la canción"
                value={[Math.min(currentTime, duration || 30)]}
                max={duration || 30}
                step={0.25}
                onValueChange={handleSeek}
              />
              <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                <span>{formatSeconds(currentTime)}</span>
                <span>{formatSeconds(duration)}</span>
              </div>
            </div>

            {/* Controles completos táctiles (>= 44x44px) */}
            <div className="flex items-center justify-between px-2">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Reproducción aleatoria"
                aria-pressed={isShuffle}
                onClick={toggleShuffle}
                className={`size-11 ${
                  isShuffle ? 'text-brand bg-brand/10' : 'text-muted-foreground'
                }`}
              >
                <Shuffle className="size-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Canción anterior"
                onClick={playPrevious}
                className="size-11 text-foreground"
              >
                <SkipBack className="size-6" />
              </Button>
              <Button
                size="icon"
                aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                onClick={togglePlay}
                disabled={!currentTrack.preview_url}
                className="size-14 rounded-full bg-primary text-primary-foreground shadow-md"
              >
                {isPlaying ? (
                  <Pause className="size-6 fill-current" />
                ) : (
                  <Play className="size-6 fill-current ml-0.5" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Siguiente canción"
                onClick={playNext}
                className="size-11 text-foreground"
              >
                <SkipForward className="size-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Repetir canción"
                aria-pressed={isRepeat}
                onClick={toggleRepeat}
                className={`size-11 ${
                  isRepeat ? 'text-brand bg-brand/10' : 'text-muted-foreground'
                }`}
              >
                <Repeat className="size-5" />
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
