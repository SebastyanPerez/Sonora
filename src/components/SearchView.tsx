import { Disc3, Heart, Loader2, Pause, Play, RefreshCw, Search, X } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { musicApi } from '../api/client';
import { getCanonicalTrackId, Track, useMusic } from '../store/musicStore';
import { AddToPlaylistPopover } from './AddToPlaylistPopover';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { EqualizerBars, triggerHeartPulse } from './ui/motion-primitives';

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
  const [activeTerm, setActiveTerm] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    currentTrack,
    isPlaying,
    likedIds,
    playTrack,
    togglePlay,
    toggleTrackLike,
  } = useMusic();

  const executeSearch = useCallback(async (term: string) => {
    const clean = term.trim();
    if (!clean) {
      abortRef.current?.abort();
      setActiveTerm('');
      setResults([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setActiveTerm(clean);
    setIsLoading(true);
    setError(null);

    try {
      const data = await musicApi.search(clean, controller.signal);
      if (!controller.signal.aborted) {
        setResults(data.tracks?.items || []);
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setError(err?.message || 'No se pudo completar la búsqueda.');
        setResults([]);
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  // Búsqueda en vivo con debounce de 300ms al escribir
  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      executeSearch('');
      return;
    }

    const timer = window.setTimeout(() => {
      executeSearch(clean);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query, executeSearch]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    executeSearch('');
    inputRef.current?.focus();
  };

  const handleGenreClick = (genre: { name: string; query: string }) => {
    setQuery(genre.name);
    executeSearch(genre.query);
  };

  const handlePlay = (track: Track) => {
    const id = getCanonicalTrackId(track);
    if (currentTrack && getCanonicalTrackId(currentTrack) === id) {
      togglePlay();
    } else {
      playTrack(track, results);
    }
  };

  const handleLike = async (
    e: React.MouseEvent<HTMLButtonElement>,
    track: Track
  ) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    const liked = await toggleTrackLike(track);
    if (liked) {
      triggerHeartPulse(btn);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-7 space-y-8">
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Buscar
        </h1>

        <form onSubmit={handleSubmit} className="max-w-xl">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              ref={inputRef}
              type="text"
              aria-label="Buscar canciones, artistas o álbumes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && query) {
                  e.preventDefault();
                  handleClear();
                }
              }}
              placeholder="Busca canciones, artistas o álbumes al instante..."
              className="pl-10 pr-11 h-11 bg-card border-border text-foreground placeholder:text-muted-foreground rounded-xl"
            />
            {isLoading ? (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center">
                <Loader2 className="size-4 text-primary animate-spin" />
              </span>
            ) : (
              query && (
                <button
                  type="button"
                  aria-label="Limpiar búsqueda"
                  onClick={handleClear}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-4" />
                </button>
              )
            )}
          </div>
        </form>
      </div>

      {/* Skeletons de carga para no dejar resultados obsoletos congelados */}
      {isLoading ? (
        <section className="space-y-4" aria-busy="true">
          <div className="h-6 w-48 rounded bg-muted animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3 p-3 rounded-xl border border-border bg-card"
              >
                <div className="aspect-square w-full rounded-lg bg-muted animate-pulse" />
                <div className="space-y-2">
                  <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : error ? (
        <div className="rounded-xl border border-border bg-card p-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-foreground">{error}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => executeSearch(activeTerm || query)}
          >
            <RefreshCw className="size-4" />
            Reintentar
          </Button>
        </div>
      ) : results.length > 0 ? (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-foreground">
            Resultados para “{activeTerm}”
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.map((track) => {
              const trackId = getCanonicalTrackId(track);
              const coverUrl = track.album?.images?.[0]?.url || '';
              const artistLabel =
                track.artists?.map((a) => a.name).join(', ') || 'Artista';
              const isCurrent =
                !!currentTrack && getCanonicalTrackId(currentTrack) === trackId;
              const isLiked = likedIds.has(trackId);

              return (
                <article
                  key={trackId}
                  className={`group flex flex-col gap-2.5 p-3 rounded-xl border transition-colors duration-150 ${
                    isCurrent
                      ? 'bg-primary/10 border-primary/40'
                      : 'bg-card border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handlePlay(track)}
                    aria-label={`${isCurrent && isPlaying ? 'Pausar' : 'Reproducir'} ${track.name}`}
                    className="flex flex-col gap-2.5 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
                  >
                    <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-muted">
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={track.name}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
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

                    <div className="min-w-0 w-full">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isCurrent && <EqualizerBars playing={isPlaying} />}
                        <h3
                          className={`truncate text-sm font-semibold ${
                            isCurrent ? 'text-primary' : 'text-foreground'
                          }`}
                        >
                          {track.name}
                        </h3>
                      </div>
                      <p className="text-muted-foreground text-xs truncate">
                        {artistLabel}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-end gap-0.5 pt-0.5 border-t border-border/50">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={
                        isLiked
                          ? `Quitar ${track.name} de favoritos`
                          : `Guardar ${track.name} en favoritos`
                      }
                      aria-pressed={isLiked}
                      className={`size-9 ${
                        isLiked ? 'text-primary' : 'text-muted-foreground'
                      }`}
                      onClick={(e) => handleLike(e, track)}
                    >
                      <Heart
                        className={`size-4 ${isLiked ? 'fill-current' : ''}`}
                      />
                    </Button>
                    <AddToPlaylistPopover track={track} />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        activeTerm && (
          <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            No encontramos canciones para “{activeTerm}”. Prueba con otro artista o género.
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
