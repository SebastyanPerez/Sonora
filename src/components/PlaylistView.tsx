import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  Clock,
  Disc3,
  Heart,
  ListMusic,
  Loader2,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { musicApi } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { useAmbientColor } from '../hooks/useAmbientColor';
import {
  getCanonicalTrackId,
  Track,
  useMusic,
  usePlayerStore,
} from '../store/musicStore';
import { AddToPlaylistPopover } from './AddToPlaylistPopover';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { EqualizerBars, triggerHeartPulse } from './ui/motion-primitives';

interface PlaylistViewProps {
  playlistName?: string;
  playlistId?: string;
  onNavigate?: (view: string) => void;
}

const COLLECTION_META: Record<
  string,
  { title: string; image: string; description: string; searchQuery?: string }
> = {
  favorites: {
    title: 'Tus me gusta',
    image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    description: 'Todas las canciones que has marcado con corazón.',
  },
  'Mis favoritas': {
    title: 'Tus me gusta',
    image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    description: 'Todas las canciones que has marcado con corazón.',
  },
  Electrónica: {
    title: 'Electrónica',
    image:
      'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&w=800&q=80',
    description: 'Sintetizadores, bajos profundos y pulsos nocturnos.',
    searchQuery: 'electronic synthwave',
  },
  'Chill Vibes': {
    title: 'Chill Vibes',
    image:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    description: 'Ritmos suaves para concentrarte o descansar.',
    searchQuery: 'lo-fi chill beats',
  },
  'Workout Mix': {
    title: 'Workout Mix',
    image:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
    description: 'Energía constante y ritmo alto de principio a fin.',
    searchQuery: 'workout hip hop energy',
  },
  'Indie Rock': {
    title: 'Indie Rock',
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

export function PlaylistView({
  playlistName = 'favorites',
  playlistId,
  onNavigate,
}: PlaylistViewProps) {
  const { session } = useAuth();
  const token = session?.access_token;

  const {
    likedTracks,
    likedIds,
    libraryLoading,
    toggleTrackLike,
    updateUserPlaylist,
    removeTrackFromUserPlaylistWithUndo,
  } = useMusic();

  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const isFavoritesView =
    !playlistId &&
    (playlistName === 'favorites' || playlistName === 'Mis favoritas');

  const meta = COLLECTION_META[playlistName] || {
    title: playlistName,
    image:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    description: 'Selección musical.',
    searchQuery: playlistName,
  };

  // Query en caché para playlist personal por ID
  const userPlaylistQuery = useQuery({
    queryKey: ['playlist-detail', playlistId, token],
    queryFn: () => musicApi.getPlaylistDetail(playlistId!, token!),
    enabled: Boolean(playlistId && token),
    staleTime: 5 * 60 * 1000,
  });

  // Query en caché para colecciones editoriales
  const collectionQuery = useQuery({
    queryKey: ['collection', playlistName],
    queryFn: async () => {
      const res = await musicApi.search(meta.searchQuery || playlistName);
      return (res.tracks?.items || []) as Track[];
    },
    enabled: !isFavoritesView && !playlistId,
    staleTime: 5 * 60 * 1000,
  });

  const userPlaylist = userPlaylistQuery.data || null;

  // Edición inline de nombre y descripción para playlists personales
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  useEffect(() => {
    setIsEditingMeta(false);
  }, [playlistId, playlistName]);

  const tracks: Track[] = isFavoritesView
    ? likedTracks
    : playlistId
    ? ((userPlaylist?.tracks || []) as Track[])
    : collectionQuery.data || [];

  const isBusy = isFavoritesView
    ? libraryLoading
    : playlistId
    ? userPlaylistQuery.isLoading
    : collectionQuery.isLoading;

  const error = isFavoritesView
    ? null
    : playlistId
    ? !token
      ? 'Inicia sesión para ver el contenido de esta playlist.'
      : (userPlaylistQuery.error as Error | null)?.message || null
    : (collectionQuery.error as Error | null)?.message || null;

  const title = playlistId ? userPlaylist?.name || 'Playlist' : meta.title;
  const description = playlistId
    ? userPlaylist?.description || 'Playlist personal'
    : meta.description;
  const headerCover = userPlaylist?.image_url || meta.image;
  const ambientRgb = useAmbientColor(playlistId && !userPlaylist?.image_url ? null : headerCover);

  const handleStartEdit = () => {
    setDraftName(userPlaylist?.name || '');
    setDraftDesc(userPlaylist?.description || '');
    setIsEditingMeta(true);
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistId || !draftName.trim() || savingMeta) return;
    setSavingMeta(true);
    const updated = await updateUserPlaylist(playlistId, {
      name: draftName.trim(),
      description: draftDesc.trim(),
    });
    setSavingMeta(false);
    if (updated) {
      setIsEditingMeta(false);
    }
  };

  const handlePlayAll = () => {
    if (tracks.length === 0) return;
    playTrack(tracks[0], tracks);
  };

  const handleTrackPress = (track: Track) => {
    const id = getCanonicalTrackId(track);
    if (currentTrack && getCanonicalTrackId(currentTrack) === id) {
      togglePlay();
    } else {
      playTrack(track, tracks);
    }
  };

  const handleLikePress = async (
    e: React.MouseEvent<HTMLButtonElement>,
    track: Track
  ) => {
    e.stopPropagation();
    const target = e.currentTarget;
    const nowLiked = await toggleTrackLike(track);
    if (nowLiked) {
      triggerHeartPulse(target);
    }
  };

  const handleRetry = () => {
    if (playlistId) {
      userPlaylistQuery.refetch();
    } else {
      collectionQuery.refetch();
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-10">
      <div className="relative overflow-hidden px-4 md:px-8 pt-6 pb-6 border-b border-border space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-400 ease-out"
          style={{
            background: ambientRgb
              ? `radial-gradient(ellipse at 20% 0%, rgba(${ambientRgb}, 0.16), transparent 68%)`
              : 'radial-gradient(ellipse at 20% 0%, color-mix(in srgb, var(--primary) 12%, transparent), transparent 68%)',
          }}
        />
        <div className="relative z-10 space-y-4">
        {onNavigate && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate(playlistId ? 'library' : 'home')}
            className="text-muted-foreground -ml-2"
          >
            <ArrowLeft className="size-4" />
            Volver
          </Button>
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
          {playlistId && !userPlaylist?.image_url ? (
            <div className="size-32 md:size-40 rounded-xl border border-border bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <ListMusic className="size-14" />
            </div>
          ) : (
            <ImageWithFallback
              src={userPlaylist?.image_url || meta.image}
              alt={title}
              className="size-32 md:size-40 rounded-xl border border-border object-cover shadow-md shrink-0"
            />
          )}

          <div className="space-y-2 flex-1 min-w-0 w-full">
            {playlistId && isEditingMeta ? (
              <form
                onSubmit={handleSaveMeta}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && !savingMeta) {
                    setIsEditingMeta(false);
                  }
                }}
                className="space-y-2.5 max-w-lg"
              >
                <Input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Nombre de la playlist"
                  aria-label="Nombre de la playlist"
                  autoFocus
                  required
                  className="font-display text-lg font-bold h-10"
                />
                <Input
                  value={draftDesc}
                  onChange={(e) => setDraftDesc(e.target.value)}
                  placeholder="Descripción (opcional)"
                  aria-label="Descripción de la playlist"
                  className="text-sm h-9"
                />
                <div className="flex items-center gap-2">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={savingMeta || !draftName.trim()}
                  >
                    {savingMeta ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Check className="size-4" />
                    )}
                    Guardar
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={savingMeta}
                    onClick={() => setIsEditingMeta(false)}
                  >
                    <X className="size-4" />
                    Cancelar
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground truncate">
                    {title}
                  </h1>
                  {playlistId && userPlaylist && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Editar nombre y descripción de la playlist"
                      title="Renombrar playlist"
                      onClick={handleStartEdit}
                      className="size-9 text-muted-foreground shrink-0"
                    >
                      <Pencil className="size-4" />
                    </Button>
                  )}
                </div>
                <p className="text-muted-foreground text-sm max-w-xl">
                  {description}
                </p>
              </>
            )}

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
        </div>
      </div>

      {/* Tabla / Lista de pistas con tabular-nums y acciones hermanas */}
      <div className="px-4 md:px-8 pt-5">
        {isBusy ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-14 rounded-xl bg-card border border-border animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 rounded-xl border border-border bg-card text-center space-y-3">
            <p className="text-sm font-medium text-foreground">{error}</p>
            <Button variant="outline" size="sm" onClick={handleRetry}>
              <RefreshCw className="size-4" />
              Reintentar
            </Button>
          </div>
        ) : tracks.length > 0 ? (
          <div>
            <div className="hidden md:grid grid-cols-[2.5rem_1.5fr_1fr_7.5rem_3.5rem] gap-4 px-3 py-2 border-b border-border text-muted-foreground text-xs font-medium">
              <div className="text-center">#</div>
              <div>Título</div>
              <div>Álbum</div>
              <div className="text-right">Acciones</div>
              <div className="flex justify-end">
                <Clock className="size-4" />
              </div>
            </div>

            <div className="divide-y divide-border/50 mt-1">
              {tracks.map((track, index) => {
                const trackId = getCanonicalTrackId(track);
                const isCurrent =
                  !!currentTrack &&
                  getCanonicalTrackId(currentTrack) === trackId;
                const isLiked = likedIds.has(trackId);
                const coverUrl =
                  track.album?.images?.[0]?.url || track.image_url || '';
                const artistName =
                  track.artists?.map((a) => a.name).join(', ') ||
                  track.artist ||
                  'Artista';

                return (
                  <div
                    key={`${trackId}-${index}`}
                    className={`group grid grid-cols-[1fr_auto_auto] md:grid-cols-[2.5rem_1.5fr_1fr_7.5rem_3.5rem] gap-2 md:gap-4 px-2.5 py-2 items-center rounded-lg transition-colors duration-150 ${
                      isCurrent
                        ? 'bg-primary/10'
                        : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                    }`}
                  >
                    <div className="hidden md:flex items-center justify-center text-xs text-muted-foreground tabular-nums">
                      {isCurrent ? (
                        <EqualizerBars playing={isPlaying} />
                      ) : (
                        <span>{index + 1}</span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTrackPress(track)}
                      aria-label={`${isCurrent && isPlaying ? 'Pausar' : 'Reproducir'} ${track.name}`}
                      className="flex items-center gap-3 min-w-0 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md py-0.5"
                    >
                      <div className="relative size-10 rounded-md overflow-hidden bg-muted shrink-0 border border-border">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={track.name}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Disc3 className="size-4 text-muted-foreground" />
                          </div>
                        )}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 transition-opacity duration-150">
                          {isCurrent && isPlaying ? (
                            <Pause className="size-3.5 fill-white text-white" />
                          ) : (
                            <Play className="size-3.5 fill-white text-white ml-0.5" />
                          )}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="md:hidden">
                            {isCurrent && <EqualizerBars playing={isPlaying} />}
                          </span>
                          <span
                            className={`text-sm font-medium truncate ${
                              isCurrent ? 'text-primary' : 'text-foreground'
                            }`}
                          >
                            {track.name}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {artistName}
                        </div>
                      </div>
                    </button>

                    <div className="hidden md:block text-sm text-muted-foreground truncate">
                      {track.album?.name || 'Single'}
                    </div>

                    <div className="flex items-center justify-end gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                          isLiked
                            ? `Quitar ${track.name} de favoritos`
                            : `Guardar ${track.name} en favoritos`
                        }
                        aria-pressed={isLiked}
                        className={`size-9 ${
                          isLiked ? 'text-primary' : 'text-muted-foreground'
                        }`}
                        onClick={(e) => handleLikePress(e, track)}
                      >
                        <Heart
                          className={`size-4 ${isLiked ? 'fill-current' : ''}`}
                        />
                      </Button>

                      {playlistId ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Quitar ${track.name} de esta playlist`}
                          title="Quitar de esta playlist"
                          className="size-9 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
                          onClick={() =>
                            removeTrackFromUserPlaylistWithUndo(playlistId, track)
                          }
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      ) : (
                        <AddToPlaylistPopover track={track} />
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground tabular-nums text-right pr-1">
                      {formatDurationMs(track.duration_ms)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-10 rounded-xl border border-border bg-card text-center space-y-3">
            <p className="text-sm font-medium text-foreground">
              {isFavoritesView
                ? 'Todavía no tienes canciones marcadas con me gusta.'
                : playlistId
                ? 'Esta playlist aún está vacía.'
                : 'No encontramos canciones para esta mezcla.'}
            </p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              {isFavoritesView
                ? 'Pulsa el corazón en cualquier canción para verla aparecer aquí al instante.'
                : 'Usa el botón “+” en cualquier canción del inicio o del buscador para añadirla a esta playlist.'}
            </p>
            {onNavigate && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('search')}
              >
                Explorar canciones
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
