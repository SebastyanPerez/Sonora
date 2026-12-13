import {
  Heart,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner@2.0.3';
import { musicApi } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { useMusic } from '../store/musicStore';
import { Button } from './ui/button';
import { Slider } from './ui/slider';

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function MusicPlayer() {
  const {
    currentTrack,
    isPlaying,
    volume,
    isShuffle,
    isRepeat,
    togglePlay,
    setIsPlaying,
    setVolume,
    playNext,
    playPrevious,
    toggleShuffle,
    toggleRepeat,
  } = useMusic();
  const { session, refreshUserStats } = useAuth();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);

  useEffect(() => {
    let active = true;
    if (!currentTrack || !session) {
      setIsLiked(false);
      return;
    }

    musicApi
      .getLikedTracks(session.access_token)
      .then((likedTracks) => {
        if (!active) return;
        const found = likedTracks.some(
          (t: any) => (t.spotify_id || t.id) === currentTrack.id
        );
        setIsLiked(found);
      })
      .catch(() => {
        if (active) setIsLiked(false);
      });

    return () => {
      active = false;
    };
  }, [currentTrack, session]);

  useEffect(() => {
    setCurrentTime(0);
    setDuration(30);
  }, [currentTrack?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isPlaying && currentTrack.preview_url) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack, setIsPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const toggleLike = async () => {
    if (!currentTrack) return;
    if (!session) {
      toast.info('Inicia sesión para guardar canciones en tus favoritos.');
      return;
    }

    try {
      if (isLiked) {
        await musicApi.unlikeTrack(session.access_token, currentTrack.id);
        setIsLiked(false);
      } else {
        await musicApi.likeTrack(session.access_token, currentTrack);
        setIsLiked(true);
      }
      refreshUserStats();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo actualizar favoritos.');
    }
  };

  const handleSeek = (vals: number[]) => {
    const nextTime = vals[0] ?? 0;
    setCurrentTime(nextTime);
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

  if (!currentTrack) return null;

  const coverUrl =
    currentTrack.album?.images?.[0]?.url || currentTrack.image_url || '';
  const artistLabel =
    currentTrack.artists?.map((a) => a.name).join(', ') ||
    currentTrack.artist ||
    'Artista';

  return (
    <footer
      aria-label="Reproductor de música"
      className="fixed bottom-0 left-0 right-0 surface-panel border-t border-border z-50"
    >
      <audio
        ref={audioRef}
        src={currentTrack.preview_url || ''}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
            setDuration(audioRef.current.duration);
          }
        }}
        onEnded={handleEnded}
      />

      {/* Vista Móvil */}
      <div className="md:hidden px-3 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {coverUrl ? (
              <img
                src={coverUrl}
                className="size-11 rounded-lg flex-shrink-0 object-cover border border-border"
                alt={currentTrack.name}
              />
            ) : (
              <div className="size-11 rounded-lg bg-muted flex-shrink-0" />
            )}
            <div className="flex flex-col min-w-0">
              <span className="text-foreground text-sm font-semibold truncate">
                {currentTrack.name}
              </span>
              <span className="text-muted-foreground text-xs truncate">
                {artistLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label={isLiked ? 'Quitar de favoritos' : 'Añadir a favoritos'}
              onClick={toggleLike}
              className={isLiked ? 'text-primary' : 'text-muted-foreground'}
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
          </div>
        </div>
      </div>

      {/* Vista Escritorio */}
      <div className="hidden md:block px-6 py-3">
        <div className="max-w-screen-2xl mx-auto grid grid-cols-[minmax(240px,1fr)_minmax(340px,1.5fr)_minmax(180px,1fr)] items-center gap-6">
          {/* Canción actual */}
          <div className="flex items-center gap-3.5 min-w-0">
            {coverUrl ? (
              <img
                src={coverUrl}
                className="size-14 rounded-lg flex-shrink-0 object-cover border border-border"
                alt={currentTrack.name}
              />
            ) : (
              <div className="size-14 rounded-lg bg-muted flex-shrink-0" />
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
            <Button
              variant="ghost"
              size="icon"
              aria-label={isLiked ? 'Quitar de favoritos' : 'Añadir a favoritos'}
              className={`shrink-0 ${
                isLiked ? 'text-primary' : 'text-muted-foreground'
              }`}
              onClick={toggleLike}
            >
              <Heart className={`size-5 ${isLiked ? 'fill-current' : ''}`} />
            </Button>
          </div>

          {/* Controles centrales */}
          <div className="flex flex-col items-center gap-1.5 w-full max-w-xl justify-self-center">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Reproducción aleatoria"
                aria-pressed={isShuffle}
                onClick={toggleShuffle}
                className={`size-9 ${
                  isShuffle ? 'text-primary bg-primary/10' : 'text-muted-foreground'
                }`}
              >
                <Shuffle className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Canción anterior"
                onClick={playPrevious}
                className="size-9 text-foreground"
              >
                <SkipBack className="size-5" />
              </Button>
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
              <Button
                variant="ghost"
                size="icon"
                aria-label="Siguiente canción"
                onClick={playNext}
                className="size-9 text-foreground"
              >
                <SkipForward className="size-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Repetir canción"
                aria-pressed={isRepeat}
                onClick={toggleRepeat}
                className={`size-9 ${
                  isRepeat ? 'text-primary bg-primary/10' : 'text-muted-foreground'
                }`}
              >
                <Repeat className="size-4" />
              </Button>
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

          {/* Control de volumen */}
          <div className="flex items-center gap-2.5 justify-end">
            <Button
              variant="ghost"
              size="icon"
              aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
              onClick={() => setIsMuted((prev) => !prev)}
              className="size-9 text-muted-foreground"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="size-5" />
              ) : (
                <Volume2 className="size-5" />
              )}
            </Button>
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
    </footer>
  );
}
