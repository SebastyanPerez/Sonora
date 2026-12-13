import { Disc3, Heart, Loader2, Play, Search, X } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner@2.0.3';
import { musicApi } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { Track, useMusic } from '../store/musicStore';
import { Button } from './ui/button';
import { Input } from './ui/input';

const GENRE_CATEGORIES = [
  { name: 'Pop', query: 'Pop hits', dot: 'bg-rose-500' },
  { name: 'Rock', query: 'Rock classics', dot: 'bg-red-500' },
  { name: 'Hip Hop', query: 'Hip Hop', dot: 'bg-amber-500' },
  { name: 'Electrónica', query: 'Electronic dance', dot: 'bg-teal-500' },
  { name: 'Jazz', query: 'Jazz essentials', dot: 'bg-orange-500' },
  { name: 'Clásica', query: 'Classical', dot: 'bg-slate-400' },
  { name: 'Reggaeton', query: 'Reggaeton', dot: 'bg-emerald-500' },
  { name: 'Indie', query: 'Indie rock', dot: 'bg-fuchsia-500' },
];

export function SearchView() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusic();
  const { session, refreshUserStats } = useAuth();

  useEffect(() => {
    if (session) {
      musicApi
        .getLikedTracks(session.access_token)
        .then((tracks) => {
          setLikedIds(new Set(tracks.map((t: any) => t.spotify_id || t.id)));
        })
        .catch(() => setLikedIds(new Set()));
    } else {
      setLikedIds(new Set());
    }
  }, [session]);

  const executeSearch = useCallback(async (term: string) => {
    const clean = term.trim();
    if (!clean) return;

    setSubmittedQuery(clean);
    setIsLoading(true);
    try {
      const data = await musicApi.search(clean);
      setResults(data.tracks?.items || []);
    } catch (err: any) {
      toast.error(err?.message || 'Error al buscar canciones.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const handleGenreClick = (genre: { name: string; query: string }) => {
    setQuery(genre.name);
    executeSearch(genre.query);
  };

  const handlePlay = (track: Track) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(track, results);
    }
  };

  const toggleLike = async (e: React.MouseEvent, track: Track) => {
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
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-7 space-y-8">
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Buscar
        </h1>

        <form onSubmit={handleSubmit} className="flex gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              aria-label="Buscar canciones, artistas o álbumes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Canciones, artistas o álbumes..."
              className="pl-10 pr-9 h-11 bg-card border-border text-foreground placeholder:text-muted-foreground rounded-xl"
            />
            {query && !isLoading && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => {
                  setQuery('');
                  setSubmittedQuery('');
                  setResults([]);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            )}
            {isLoading && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-primary animate-spin" />
            )}
          </div>
          <Button type="submit" size="lg" disabled={isLoading || !query.trim()}>
            Buscar
          </Button>
        </form>
      </div>

      {results.length > 0 ? (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-foreground">
            Resultados para “{submittedQuery}”
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.map((track) => {
              const coverUrl = track.album?.images?.[0]?.url || '';
              const isCurrent = currentTrack?.id === track.id;
              const isLiked = likedIds.has(track.id);

              return (
                <div
                  key={track.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handlePlay(track)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handlePlay(track);
                    }
                  }}
                  className={`group flex flex-col gap-3 p-3 rounded-xl border pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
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
                        className="w-full h-full object-cover"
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

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3
                        className={`truncate text-sm font-semibold ${
                          isCurrent ? 'text-primary' : 'text-foreground'
                        }`}
                      >
                        {track.name}
                      </h3>
                      <p className="text-muted-foreground text-xs truncate">
                        {track.artists?.map((a) => a.name).join(', ')}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={
                        isLiked ? 'Quitar de favoritos' : 'Guardar en favoritos'
                      }
                      className={`size-8 shrink-0 ${
                        isLiked ? 'text-primary' : 'text-muted-foreground'
                      }`}
                      onClick={(e: React.MouseEvent) => toggleLike(e, track)}
                    >
                      <Heart className={`size-4 ${isLiked ? 'fill-current' : ''}`} />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        !isLoading &&
        submittedQuery && (
          <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            No encontramos canciones para “{submittedQuery}”. Prueba con otro artista o género.
          </div>
        )
      )}

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-foreground">
          Explorar por género
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {GENRE_CATEGORIES.map((genre) => (
            <button
              key={genre.name}
              type="button"
              onClick={() => handleGenreClick(genre)}
              className="flex items-center justify-between p-4 h-20 rounded-xl border border-border bg-card text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/70"
            >
              <span className="font-semibold text-base text-foreground">
                {genre.name}
              </span>
              <span className={`size-3 rounded-full ${genre.dot}`} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
