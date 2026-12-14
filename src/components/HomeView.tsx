import { useQuery } from '@tanstack/react-query';
import {
  Compass,
  Disc3,
  Flame,
  Headphones,
  Heart,
  Moon,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Zap,
} from 'lucide-react';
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
import { LoginModal } from './auth/LoginModal';
import { Button } from './ui/button';
import { EqualizerBars, triggerHeartPulse } from './ui/motion-primitives';

interface HomeViewProps {
  onNavigate?: (view: string) => void;
}

export const EDITORIAL_MIXES = [
  {
    name: 'Electrónica',
    subtitle: 'Sintetizadores y pulso nocturno',
    cover: '/covers/electronica.jpg',
    icon: Zap,
  },
  {
    name: 'Chill Vibes',
    subtitle: 'Lo-fi y concentración',
    cover: '/covers/chill-vibes.jpg',
    icon: Moon,
  },
  {
    name: 'Workout Mix',
    subtitle: 'Energía y ritmo alto',
    cover: '/covers/workout-mix.jpg',
    icon: Flame,
  },
  {
    name: 'Indie Rock',
    subtitle: 'Guitarras y escenas alternativas',
    cover: '/covers/indie-rock.jpg',
    icon: Radio,
  },
];

function formatDurationMs(ms?: number): string {
  if (!ms || !Number.isFinite(ms)) return '0:30';
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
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
  const loading = authLoading || recsQuery.isLoading;
  const error = (recsQuery.error as Error | null)?.message || null;

  const featuredTrack = recommendations[0] || null;
  const rotationTracks = recommendations.slice(1, 6);
  const discoveryTracks = recommendations.slice(6);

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

  const featuredId = featuredTrack ? getCanonicalTrackId(featuredTrack) : '';
  const isFeaturedCurrent =
    !!currentTrack &&
    !!featuredId &&
    getCanonicalTrackId(currentTrack) === featuredId;
  const isFeaturedLiked = featuredId ? likedIds.has(featuredId) : false;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-7 py-6 space-y-8">
      {/* Encabezado compacto + fila de accesos rápidos estilo DICE */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-0.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
              {!authLoading && user ? `Hola, ${displayName}` : 'Empieza a escuchar'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {!authLoading && user && genres.length > 0
                ? `Mezcla diaria para ${genres.join(' · ')}`
                : 'Selección curada, pistas en rotación y tus listas en un solo lugar.'}
            </p>
          </div>
        </div>

        {/* Barra compacta de accesos con icono (sin desperdiciar altura) */}
        {onNavigate && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {EDITORIAL_MIXES.map((mix) => {
              const Icon = mix.icon;
              return (
                <button
                  key={mix.name}
                  type="button"
                  onClick={() => onNavigate(`playlist:${mix.name}`)}
                  className="shrink-0 inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-border bg-card text-xs font-medium text-foreground pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent"
                >
                  <Icon className="size-3.5 text-muted-foreground" />
                  <span>{mix.name}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onNavigate('playlist:favorites')}
              className="shrink-0 inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-border bg-card text-xs font-medium text-foreground pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent"
            >
              <Heart className="size-3.5 text-brand" />
              <span>Tus me gusta</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('search')}
              className="shrink-0 inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-border bg-card text-xs font-medium text-foreground pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent"
            >
              <Compass className="size-3.5 text-muted-foreground" />
              <span>Explorar</span>
            </button>
          </div>
        )}
      </section>

      {/* Bloque Bento Editorial 2 columnas (Carátula protagonista + Lista densa "En rotación") */}
      {loading ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 min-h-[320px] rounded-2xl bg-card border border-border animate-pulse" />
          <div className="lg:col-span-5 min-h-[320px] rounded-2xl bg-card border border-border animate-pulse" />
        </section>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-3">
          <p className="text-sm font-medium text-foreground">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => recsQuery.refetch()}
          >
            <RefreshCw className="size-4" />
            Reintentar
          </Button>
        </div>
      ) : featuredTrack ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Izquierda: Tarjeta protagonista a sangre (estilo DICE) */}
          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-border bg-card min-h-[310px] sm:min-h-[340px] flex flex-col justify-end group">
            {featuredTrack.album?.images?.[0]?.url ? (
              <img
                src={featuredTrack.album.images[0].url}
                alt={featuredTrack.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.02]"
              />
            ) : (
              <div className="absolute inset-0 bg-muted flex items-center justify-center">
                <Disc3 className="size-16 text-muted-foreground" />
              </div>
            )}

            {/* Scrim legible neutro (cero brillo morado) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15"
            />

            <div className="relative z-10 p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-white/75">
                  {featuredTrack.album?.name || 'Destacado hoy'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight line-clamp-2">
                  {featuredTrack.name}
                </h2>
                <p className="text-sm text-white/80 truncate">
                  {featuredTrack.artists?.map((a) => a.name).join(', ') ||
                    'Artista'}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleTrackPress(featuredTrack, recommendations)}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-white text-[#0a0a0b] text-sm font-bold pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/90"
                >
                  {isFeaturedCurrent && isPlaying ? (
                    <Pause className="size-4 fill-current" />
                  ) : (
                    <Play className="size-4 fill-current ml-0.5" />
                  )}
                  <span>
                    {isFeaturedCurrent && isPlaying
                      ? 'Pausar'
                      : 'Reproducir ahora'}
                  </span>
                </button>

                <button
                  type="button"
                  aria-label={
                    isFeaturedLiked
                      ? 'Quitar de favoritos'
                      : 'Guardar en favoritos'
                  }
                  aria-pressed={isFeaturedLiked}
                  onClick={(e) => handleLikePress(e, featuredTrack)}
                  className={`inline-flex size-10 items-center justify-center rounded-full bg-black/50 backdrop-blur-md border border-white/15 pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isFeaturedLiked ? 'text-brand' : 'text-white'
                  }`}
                >
                  <Heart
                    className={`size-4 ${isFeaturedLiked ? 'fill-current' : ''}`}
                  />
                </button>

                <AddToPlaylistPopover
                  track={featuredTrack}
                  className="rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white hover:text-white hover:bg-black/70"
                />
              </div>
            </div>
          </div>

          {/* Derecha: Lista densa "En rotación" (5 pistas en 1 clic) */}
          <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-4 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between px-1.5 pb-1">
              <h2 className="font-display text-base font-bold text-foreground">
                En rotación
              </h2>
              <span className="text-xs text-muted-foreground">
                Selección inmediata
              </span>
            </div>

            <div className="space-y-1 flex-1">
              {rotationTracks.map((track) => {
                const id = getCanonicalTrackId(track);
                const isCurrent =
                  !!currentTrack && getCanonicalTrackId(currentTrack) === id;
                const isLiked = likedIds.has(id);
                const cover = track.album?.images?.[0]?.url || '';
                const artist =
                  track.artists?.map((a) => a.name).join(', ') || 'Artista';

                return (
                  <div
                    key={id}
                    className={`group flex items-center gap-2 p-1.5 rounded-xl transition-colors duration-150 ${
                      isCurrent
                        ? 'bg-accent'
                        : '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleTrackPress(track, recommendations)}
                      className="flex-1 flex items-center gap-3 min-w-0 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
                    >
                      <div className="relative size-11 rounded-lg overflow-hidden bg-muted shrink-0">
                        {cover ? (
                          <img
                            src={cover}
                            alt={track.name}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Disc3 className="size-4 text-muted-foreground" />
                          </div>
                        )}
                        <span className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 transition-opacity duration-150">
                          {isCurrent && isPlaying ? (
                            <Pause className="size-3.5 fill-white text-white" />
                          ) : (
                            <Play className="size-3.5 fill-white text-white ml-0.5" />
                          )}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isCurrent && <EqualizerBars playing={isPlaying} />}
                          <p
                            className={`text-sm font-semibold truncate ${
                              isCurrent ? 'text-brand' : 'text-foreground'
                            }`}
                          >
                            {track.name}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {artist}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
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
                        className={`size-8 ${
                          isLiked ? 'text-brand' : 'text-muted-foreground'
                        }`}
                      >
                        <Heart
                          className={`size-3.5 ${isLiked ? 'fill-current' : ''}`}
                        />
                      </Button>
                      <span className="text-xs text-muted-foreground tabular-nums w-8 text-right pr-1">
                        {formatDurationMs(track.duration_ms)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Tarjeta de contraste invertido (blanca sobre carbón en modo oscuro, estilo DICE) */}
      {!authLoading && !user && (
        <section className="card-inverted p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-xl">
            <div className="size-11 rounded-xl bg-brand text-white flex items-center justify-center shrink-0">
              <Headphones className="size-5" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-xl font-extrabold leading-tight">
                Encuentra música según tus artistas y géneros
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: 'var(--inverted-muted)' }}
              >
                Crea una cuenta en segundos para guardar favoritos, armar playlists personalizadas y ajustar tus recomendaciones.
              </p>
            </div>
          </div>

          <LoginModal>
            <button
              type="button"
              className="shrink-0 h-10 px-6 rounded-full bg-[#0a0a0b] text-white dark:bg-[#0a0a0b] dark:text-white text-sm font-bold pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Empezar ahora
            </button>
          </LoginModal>
        </section>
      )}

      {/* Mezclas editoriales con portadas propias generadas */}
      {onNavigate && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-foreground">
              Mezclas editoriales
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {EDITORIAL_MIXES.map((mix) => (
              <button
                key={mix.name}
                type="button"
                onClick={() => onNavigate(`playlist:${mix.name}`)}
                className="group relative aspect-square rounded-2xl overflow-hidden border border-border bg-card text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <img
                  src={mix.cover}
                  alt={mix.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 space-y-0.5">
                  <h3 className="font-display text-base font-bold text-white leading-tight">
                    {mix.name}
                  </h3>
                  <p className="text-xs text-white/75 truncate">
                    {mix.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Tus favoritos recientes (compacto) */}
      {!authLoading && user && likedTracks.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-foreground">
              Guardadas recientemente
            </h2>
            {onNavigate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('playlist:favorites')}
                className="text-muted-foreground rounded-full"
              >
                Ver todas
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {likedTracks.slice(0, 4).map((track) => {
              const id = getCanonicalTrackId(track);
              const cover =
                track.album?.images?.[0]?.url || track.image_url || '';
              const artist =
                track.artists?.map((a) => a.name).join(', ') ||
                track.artist ||
                'Artista';
              const isCurrent =
                !!currentTrack && getCanonicalTrackId(currentTrack) === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTrackPress(track, likedTracks)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isCurrent
                      ? 'bg-accent border-brand/40'
                      : 'bg-card border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/70'
                  }`}
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={track.name}
                      className="size-12 rounded-lg object-cover shrink-0"
                    />
                  ) : (
                    <div className="size-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Disc3 className="size-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isCurrent ? 'text-brand' : 'text-foreground'
                      }`}
                    >
                      {track.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {artist}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Descubrimiento adicional */}
      {discoveryTracks.length > 0 && (
        <section className="space-y-3.5">
          <h2 className="font-display text-xl font-bold text-foreground">
            Más para descubrir
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {discoveryTracks.map((track) => {
              const id = getCanonicalTrackId(track);
              const cover =
                track.album?.images?.[0]?.url || track.image_url || '';
              const artist =
                track.artists?.map((a) => a.name).join(', ') ||
                track.artist ||
                'Artista';
              const isCurrent =
                !!currentTrack && getCanonicalTrackId(currentTrack) === id;
              const isLiked = likedIds.has(id);

              return (
                <article
                  key={id}
                  className={`group flex flex-col gap-2 p-2.5 rounded-xl border transition-colors duration-150 ${
                    isCurrent
                      ? 'bg-accent border-brand/40'
                      : 'bg-card border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleTrackPress(track, recommendations)}
                    className="flex flex-col gap-2 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
                  >
                    <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-muted">
                      {cover ? (
                        <img
                          src={cover}
                          alt={track.name}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Disc3 className="size-7 text-muted-foreground" />
                        </div>
                      )}
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-2 right-2 flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-[opacity,transform] duration-180 ease-[var(--ease-out)] ${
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

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isCurrent && <EqualizerBars playing={isPlaying} />}
                        <h3
                          className={`text-sm font-semibold truncate ${
                            isCurrent ? 'text-brand' : 'text-foreground'
                          }`}
                        >
                          {track.name}
                        </h3>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {artist}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-end gap-0.5 pt-0.5 border-t border-border/50">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={
                        isLiked ? 'Quitar de favoritos' : 'Guardar en favoritos'
                      }
                      aria-pressed={isLiked}
                      onClick={(e) => handleLikePress(e, track)}
                      className={`size-8 ${
                        isLiked ? 'text-brand' : 'text-muted-foreground'
                      }`}
                    >
                      <Heart
                        className={`size-3.5 ${isLiked ? 'fill-current' : ''}`}
                      />
                    </Button>
                    <AddToPlaylistPopover track={track} className="size-8" />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
