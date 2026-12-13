import { Clock, Disc3, Heart, Play } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner@2.0.3';
import { musicApi } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { Track, useMusic } from '../store/musicStore';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Button } from './ui/button';

interface PlaylistViewProps {
  playlistName: string;
}

const COLLECTION_META: Record<
  string,
  { image: string; description: string; searchQuery: string }
> = {
  'Mis favoritas': {
    image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    description: 'Tus canciones guardadas y recomendaciones afines.',
    searchQuery: ' synthwave electronic hits',
  },
  Electrónica: {
    image:
      'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&w=800&q=80',
    description: 'Sintetizadores, bajos profundos y pulsos nocturnos.',
    searchQuery: 'electronic synthwave',
  },
  'Chill Vibes': {
    image:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    description: 'Ritmos suaves para concentrarte o descansar.',
    searchQuery: 'lo-fi chill beats',
  },
  'Workout Mix': {
    image:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
    description: 'Energía constante y ritmo alto de principio a fin.',
    searchQuery: 'workout hip hop energy',
  },
  'Indie Rock': {
    image:
      'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=800&q=80',
    description: 'Guitarras alternativas y clásicos independientes.',
    searchQuery: 'indie rock alternative',
  },
};

function formatDurationMs(ms?: number): string {
  if (!ms || !Number.isFinite(ms)) return '0:30';
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function PlaylistView({ playlistName }: PlaylistViewProps) {
  const meta = COLLECTION_META[playlistName] || {
    image:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    description: 'Selección personalizada de canciones.',
    searchQuery: playlistName,
  };

  const { session, refreshUserStats } = useAuth();
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusic();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchTracks = async () => {
      setLoading(true);
      try {
        if (session) {
          const liked = await musicApi.getLikedTracks(session.access_token);
          if (active) {
            setLikedIds(new Set(liked.map((t: any) => t.spotify_id || t.id)));
          }
          if (playlistName === 'Mis favoritas' && liked.length > 0) {
            if (active) {
              setTracks(liked);
              setLoading(false);
            }
            return;
          }
        }

        const res = await musicApi.search(meta.searchQuery);
        if (active) {
          setTracks(res.tracks?.items || []);
        }
      } catch {
        if (active) setTracks([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTracks();
    return () => {
      active = false;
    };
  }, [playlistName, session, meta.searchQuery]);

  const handlePlayAll = () => {
    if (tracks.length === 0) return;
    playTrack(tracks[0], tracks);
  };

  const handleTrackClick = (track: Track) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(track, tracks);
    }
  };

  const handleLike = async (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    if (!session) {
      toast.info('Inicia sesión para guardar canciones en tus favoritos.');
      return;
    }

    const id = track.id;
    const isLiked = likedIds.has(id);
    try {
      if (isLiked) {
        await musicApi.unlikeTrack(session.access_token, id);
        setLikedIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      } else {
        await musicApi.likeTrack(session.access_token, track);
        setLikedIds((prev) => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
      }
      refreshUserStats();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo actualizar favoritos.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-10">
      {/* Cabecera sin kicker/eyebrow decorativo */}
      <div className="px-4 md:px-8 pt-7 pb-6 border-b border-border flex flex-col sm:flex-row items-start sm:items-end gap-5">
        <ImageWithFallback
          src={meta.image}
          alt={playlistName}
          className="size-36 md:size-44 rounded-xl border border-border object-cover shadow-md shrink-0"
        />
        <div className="space-y-2 flex-1 min-w-0">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground truncate">
            {playlistName}
          </h1>
          <p className="text-muted-foreground text-sm max-w-xl">
            {meta.description}
          </p>
          <div className="flex items-center gap-3 pt-1">
            <Button
              onClick={handlePlayAll}
              disabled={tracks.length === 0}
              className="rounded-full px-6 font-semibold"
            >
              <Play className="size-4 fill-current" />
              Reproducir
            </Button>
            <span className="text-xs text-muted-foreground tabular-nums">
              {tracks.length} {tracks.length === 1 ? 'canción' : 'canciones'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabla / Lista de pistas con tabular-nums */}
      <div className="px-4 md:px-8 pt-5">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-14 rounded-xl bg-card border border-border animate-pulse"
              />
            ))}
          </div>
        ) : tracks.length > 0 ? (
          <div>
            <div className="hidden md:grid grid-cols-[2.5rem_1.5fr_1fr_3rem_3.5rem] gap-4 px-3 py-2 border-b border-border text-muted-foreground text-xs font-medium">
              <div className="text-center">#</div>
              <div>Título</div>
              <div>Álbum</div>
              <div />
              <div className="flex justify-end">
                <Clock className="size-4" />
              </div>
            </div>

            <div className="divide-y divide-border/50 mt-1">
              {tracks.map((track, index) => {
                const isCurrent = currentTrack?.id === track.id;
                const isLiked = likedIds.has(track.id);
                const coverUrl =
                  track.album?.images?.[0]?.url || track.image_url || '';
                const artistName =
                  track.artists?.map((a) => a.name).join(', ') ||
                  track.artist ||
                  'Artista';

                return (
                  <div
                    key={`${track.id}-${index}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleTrackClick(track)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleTrackClick(track);
                      }
                    }}
                    className={`group grid grid-cols-[2rem_1fr_auto_auto] md:grid-cols-[2.5rem_1.5fr_1fr_3rem_3.5rem] gap-3 md:gap-4 px-3 py-2.5 items-center rounded-lg pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isCurrent
                        ? 'bg-primary/10'
                        : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                    }`}
                  >
                    <div className="text-center text-xs text-muted-foreground tabular-nums">
                      {isCurrent && isPlaying ? (
                        <Play className="size-3.5 fill-primary text-primary mx-auto" />
                      ) : (
                        <span>{index + 1}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 min-w-0">
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={track.name}
                          loading="lazy"
                          className="size-10 rounded-md object-cover shrink-0 border border-border"
                        />
                      ) : (
                        <div className="size-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                          <Disc3 className="size-4 text-muted-foreground" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium truncate ${
                            isCurrent ? 'text-primary' : 'text-foreground'
                          }`}
                        >
                          {track.name}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {artistName}
                        </div>
                      </div>
                    </div>

                    <div className="hidden md:block text-sm text-muted-foreground truncate">
                      {track.album?.name || 'Single'}
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={
                        isLiked ? 'Quitar de favoritos' : 'Añadir a favoritos'
                      }
                      className={`size-8 ${
                        isLiked ? 'text-primary' : 'text-muted-foreground'
                      }`}
                      onClick={(e) => handleLike(e, track)}
                    >
                      <Heart
                        className={`size-4 ${isLiked ? 'fill-current' : ''}`}
                      />
                    </Button>

                    <div className="text-xs text-muted-foreground tabular-nums text-right">
                      {formatDurationMs(track.duration_ms)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-xl border border-border bg-card text-center text-sm text-muted-foreground">
            No se encontraron canciones para esta colección. Verifica que el backend local esté corriendo.
          </div>
        )}
      </div>
    </div>
  );
}
