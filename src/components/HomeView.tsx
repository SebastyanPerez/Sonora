import { useQuery } from '@tanstack/react-query';
import { Compass, Disc3, Heart, Pause, Play, RefreshCw } from 'lucide-react';
import React, { useMemo } from 'react';
import { musicApi } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import {
  getCanonicalTrackId,
  Track,
  useMusic,
  usePlayerStore,
} from '../store/musicStore';
import { AddToPlaylistPopover } from './AddToPlaylistPopover';
import { CURATED_COLLECTIONS } from './Sidebar';
import { LoginModal } from './auth/LoginModal';
import { Button } from './ui/button';
import { EqualizerBars, triggerHeartPulse } from './ui/motion-primitives';

interface HomeViewProps {
  onNavigate?: (view: string) => void;
}

function TrackCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-3 rounded-xl border border-border bg-card">
      <div className="aspect-square w-full rounded-lg bg-muted animate-pulse" />
      <div className="space-y-2">
        <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
        <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
      </div>
    </div>
  );
}

export function HomeView({ onNavigate }: HomeViewProps) {
  const { user, preferences, isLoading: authLoading } = useAuth();
  const { likedTracks, likedIds, toggleTrackLike } = useMusic();

  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const genres = useMemo(
    () =>
      user && preferences?.favorite_genres?.length
        ? preferences.favorite_genres
        : [],
    [user, preferences?.favorite_genres]
  );

  const recsQuery = useQuery({
    queryKey: ['recommendations', genres.slice().sort().join(',')],
    queryFn: () => musicApi.getRecommendations(genres),
    enabled: !authLoading,
    staleTime: 5 * 60 * 1000,
  });

  const recommendations: Track[] = recsQuery.data?.tracks || [];
  const loading = recsQuery.isLoading;
  const error = (recsQuery.error as Error | null)?.message || null;
  const loadContent = () => {
    recsQuery.refetch();
  };

  const handleTrackPress = (track: Track, list: Track[]) => {
    const id = getCanonicalTrackId(track);
    if (currentTrack && getCanonicalTrackId(currentTrack) === id) {
      togglePlay();
    } else {
      playTrack(track, list);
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

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0];

  const recentTracks = likedTracks.slice(0, 6);

  const renderTrackCard = (track: Track, list: Track[]) => {
    const trackId = getCanonicalTrackId(track);
    const coverUrl = track.album?.images?.[0]?.url || track.image_url || '';
    const artistName =
      track.artists?.map((a) => a.name).join(', ') || track.artist || 'Artista';
    const isCurrent =
      !!currentTrack && getCanonicalTrackId(currentTrack) === trackId;
    const isLiked = likedIds.has(trackId);

    return (
      <article
        key={trackId}
        className={`group relative flex flex-col gap-2.5 p-3 rounded-xl border transition-colors duration-150 ${
          isCurrent
            ? 'bg-primary/10 border-primary/40'
            : 'bg-card border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
        }`}
      >
        {/* Botón primario semántico (sin anidar otros botones adentro) */}
        <button
          type="button"
          onClick={() => handleTrackPress(track, list)}
          aria-label={`${isCurrent && isPlaying ? 'Pausar' : 'Reproducir'} ${track.name} de ${artistName}`}
          className="flex flex-col gap-2.5 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
        >
          <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-muted">
            {coverUrl ? (
              <img
                src={coverUrl}
                alt={track.name}
                loading="lazy"
                className="object-cover w-full h-full transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <Disc3 className="size-8" />
              </div>
            )}

            <span
              aria-hidden="true"
              className={`absolute bottom-2.5 right-2.5 flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-[opacity,transform] duration-180 ease-[var(--ease-out)] ${
                isCurrent
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-1.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0'
              }`}
            >
              {isCurrent && isPlaying ? (
                <Pause className="size-4 fill-current" />
              ) : (
                <Play className="size-4 fill-current ml-0.5" />
              )}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 min-w-0 w-full pr-1">
            <div className="flex items-center gap-1.5 min-w-0">
              {isCurrent && <EqualizerBars playing={isPlaying} />}
              <h3
                className={`font-semibold text-sm truncate ${
                  isCurrent ? 'text-primary' : 'text-foreground'
                }`}
                title={track.name}
              >
                {track.name}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground truncate w-full">
              {artistName}
            </p>
          </div>
        </button>

        {/* Acciones secundarias hermanas (no anidadas dentro de <button>) */}
        <div className="flex items-center justify-end gap-0.5 pt-0.5 border-t border-border/50">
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
            onClick={(e) => handleLikePress(e, track)}
            className={`size-9 ${
              isLiked ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <Heart className={`size-4 ${isLiked ? 'fill-current' : ''}`} />
          </Button>
          <AddToPlaylistPopover track={track} />
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-7 space-y-9">
      {/* Encabezado */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            {!authLoading && user ? `Hola, ${displayName}` : 'Descubre música'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {!authLoading && user && preferences?.favorite_genres?.length
              ? `Selección ajustada a ${preferences.favorite_genres.join(', ')}`
              : 'Escucha vistas previas al instante y arma tus propias playlists.'}
          </p>
        </div>

        {onNavigate && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('search')}
            className="self-start sm:self-auto"
          >
            <Compass className="size-4" />
            Explorar catálogo
          </Button>
        )}
      </section>

      {/* Acceso rápido a mezclas en móvil (donde el Sidebar está oculto) */}
      {onNavigate && (
        <section className="md:hidden space-y-2.5">
          <h2 className="text-xs font-semibold text-muted-foreground">
            Mezclas rápidas
          </h2>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {CURATED_COLLECTIONS.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => onNavigate(`playlist:${col}`)}
                className="shrink-0 h-9 px-3.5 rounded-full border border-border bg-card text-xs font-medium text-foreground pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {col}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Banner discreto para invitados (oculto mientras verifica sesión inicial) */}
      {!authLoading && !user && (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-lg font-bold text-foreground">
              Guarda tu música favorita
            </h2>
            <p className="text-sm text-muted-foreground">
              Inicia sesión para crear playlists personalizadas, marcar canciones con me gusta y recibir sugerencias a tu medida.
            </p>
          </div>
          <LoginModal>
            <Button className="shrink-0 font-semibold">Crear cuenta o entrar</Button>
          </LoginModal>
        </section>
      )}

      {/* Favoritos recientes del usuario */}
      {!authLoading && user && recentTracks.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-foreground">
              Tus favoritos recientes
            </h2>
            {onNavigate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('library')}
                className="text-muted-foreground"
              >
                Ver todo
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {recentTracks.map((track) => renderTrackCard(track, recentTracks))}
          </div>
        </section>
      )}

      {/* Recomendaciones o Tendencias */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-foreground">
            {!authLoading && user && preferences?.favorite_genres?.length
              ? 'Recomendado para ti'
              : 'Tendencias destacadas'}
          </h2>
        </div>

        {authLoading || loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, idx) => (
              <TrackCardSkeleton key={idx} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
            <p className="text-sm font-medium text-foreground">{error}</p>
            <Button variant="outline" size="sm" onClick={loadContent}>
              <RefreshCw className="size-4" />
              Reintentar
            </Button>
          </div>
        ) : recommendations.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {recommendations.map((track) =>
              renderTrackCard(track, recommendations)
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-8 text-center space-y-2">
            <p className="text-sm font-medium text-foreground">
              No hay recomendaciones disponibles ahora mismo.
            </p>
            <p className="text-xs text-muted-foreground">
              Explora el buscador para encontrar tus artistas favoritos.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
