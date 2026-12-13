import { Compass, Disc3, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { musicApi } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { Track, useMusic } from '../store/musicStore';
import { LoginModal } from './auth/LoginModal';
import { Button } from './ui/button';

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
  const { user, preferences, session } = useAuth();
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusic();
  const [recommendations, setRecommendations] = useState<Track[]>([]);
  const [recentTracks, setRecentTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadContent = async () => {
      setLoading(true);
      try {
        const genres =
          user && preferences?.favorite_genres?.length
            ? preferences.favorite_genres
            : [];
        const [recs, liked] = await Promise.all([
          musicApi.getRecommendations(genres),
          session ? musicApi.getLikedTracks(session.access_token) : Promise.resolve([]),
        ]);

        if (!active) return;
        setRecommendations(recs.tracks || []);
        setRecentTracks(Array.isArray(liked) ? liked.slice(0, 6) : []);
      } catch {
        if (!active) return;
        setRecommendations([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadContent();
    return () => {
      active = false;
    };
  }, [user, preferences, session]);

  const handleTrackPress = (track: Track, list: Track[]) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(track, list);
    }
  };

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0];

  const renderTrackCard = (track: Track, list: Track[]) => {
    const coverUrl = track.album?.images?.[0]?.url || track.image_url || '';
    const artistName =
      track.artists?.map((a) => a.name).join(', ') || track.artist || 'Artista';
    const isCurrent = currentTrack?.id === track.id;

    return (
      <button
        key={track.id || track.spotify_id}
        type="button"
        onClick={() => handleTrackPress(track, list)}
        className={`group relative flex flex-col gap-3 p-3 rounded-xl border text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          isCurrent
            ? 'bg-primary/10 border-primary/40'
            : 'bg-card border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
        }`}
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
            className={`absolute bottom-2.5 right-2.5 flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-[opacity,transform] duration-150 ease-[var(--ease-out)] ${
              isCurrent && isPlaying
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-1.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0'
            }`}
          >
            <Play className="size-4 fill-current ml-0.5" />
          </span>
        </div>

        <div className="flex flex-col gap-0.5 min-w-0 w-full">
          <h3
            className={`font-semibold text-sm truncate w-full ${
              isCurrent ? 'text-primary' : 'text-foreground'
            }`}
            title={track.name}
          >
            {track.name}
          </h3>
          <p className="text-xs text-muted-foreground truncate w-full">
            {artistName}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-7 space-y-10">
      {/* Encabezado */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            {user ? `Hola, ${displayName}` : 'Descubre música'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {user && preferences?.favorite_genres?.length
              ? `Basado en tus géneros: ${preferences.favorite_genres.join(', ')}`
              : 'Escucha vistas previas al instante o guarda tus canciones favoritas.'}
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

      {/* Banner discreto para invitados (no bloquea la escucha) */}
      {!user && (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-lg font-bold text-foreground">
              Guarda tu colección en local
            </h2>
            <p className="text-sm text-muted-foreground">
              Crea una cuenta para conservar tus playlists, canciones con me gusta y géneros preferidos en PostgreSQL.
            </p>
          </div>
          <LoginModal>
            <Button className="shrink-0 font-semibold">Crear cuenta o entrar</Button>
          </LoginModal>
        </section>
      )}

      {/* Favoritos recientes del usuario */}
      {user && recentTracks.length > 0 && (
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
                Ver biblioteca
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
            {user && preferences?.favorite_genres?.length
              ? 'Recomendado para ti'
              : 'Tendencias destacadas'}
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, idx) => (
              <TrackCardSkeleton key={idx} />
            ))}
          </div>
        ) : recommendations.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {recommendations.map((track) =>
              renderTrackCard(track, recommendations)
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
            <p className="text-sm font-medium text-foreground">
              No se pudo cargar el catálogo en este momento.
            </p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Asegúrate de tener iniciado el backend local en Python (`python app.py` en la carpeta `backend`) para consultar canciones.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
