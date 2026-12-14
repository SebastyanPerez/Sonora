import {
  AlertCircle,
  Compass,
  Disc3,
  Heart,
  ListMusic,
  Loader2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect, useId, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  getCanonicalTrackId,
  Track,
  useMusic,
  usePlayerStore,
} from '../store/musicStore';
import { AddToPlaylistPopover } from './AddToPlaylistPopover';
import { EDITORIAL_MIXES } from './HomeView';
import { LoginModal } from './auth/LoginModal';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { EqualizerBars } from './ui/motion-primitives';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface LibraryViewProps {
  onNavigate?: (view: string) => void;
  initialCreating?: boolean;
}

export function LibraryView({
  onNavigate,
  initialCreating = false,
}: LibraryViewProps) {
  const { session } = useAuth();
  const {
    likedTracks,
    playlists,
    libraryLoading,
    libraryError,
    refreshLibrary,
    toggleTrackLike,
    createUserPlaylist,
    deleteUserPlaylistWithUndo,
  } = useMusic();

  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const [activeTab, setActiveTab] = useState<string>(
    initialCreating ? 'playlists' : 'favorites'
  );
  const [isCreating, setIsCreating] = useState(initialCreating);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const nameInputId = useId();
  const descInputId = useId();

  useEffect(() => {
    if (initialCreating) {
      setActiveTab('playlists');
      setIsCreating(true);
    }
  }, [initialCreating]);

  useEffect(() => {
    if (isCreating) {
      window.setTimeout(() => nameInputRef.current?.focus(), 40);
    }
  }, [isCreating]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || submitting) return;

    setSubmitting(true);
    const created = await createUserPlaylist(newName, newDescription);
    setSubmitting(false);

    if (created) {
      setNewName('');
      setNewDescription('');
      setIsCreating(false);
      setActiveTab('playlists');
    }
  };

  const handlePlay = (track: Track) => {
    const id = getCanonicalTrackId(track);
    if (currentTrack && getCanonicalTrackId(currentTrack) === id) {
      togglePlay();
    } else {
      playTrack(track, likedTracks);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-foreground">
            Tu biblioteca
          </h1>
          <p className="text-sm text-muted-foreground">
            Tus canciones con me gusta, playlists personales y colecciones.
          </p>
        </div>

        {session && !isCreating && (
          <Button
            size="sm"
            className="font-semibold"
            onClick={() => {
              setActiveTab('playlists');
              setIsCreating(true);
            }}
          >
            <Plus className="size-4" />
            Nueva playlist
          </Button>
        )}
      </div>

      {/* Creación inline rápida (reemplaza el modal bloqueante) */}
      {session && isCreating && (
        <form
          onSubmit={handleCreateSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsCreating(false);
            }
          }}
          className="card-surface p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-foreground">
              Nueva playlist
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Cerrar creación de playlist"
              className="size-9 text-muted-foreground"
              onClick={() => setIsCreating(false)}
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor={nameInputId}
                className="text-xs font-medium text-muted-foreground block"
              >
                Nombre
              </label>
              <Input
                ref={nameInputRef}
                id={nameInputId}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. Noche de estudio"
                required
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor={descInputId}
                className="text-xs font-medium text-muted-foreground block"
              >
                Descripción (opcional)
              </label>
              <Input
                id={descInputId}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Synthwave y electrónica suave"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCreating(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={submitting || !newName.trim()}
            >
              {submitting && <Loader2 className="size-4 animate-spin" />}
              Crear playlist
            </Button>
          </div>
        </form>
      )}

      {/* Un único CTA claro para invitados (sin triplicar botones de login) */}
      {!session && (
        <div className="p-5 bg-card border border-border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-foreground">
              Sincroniza tu biblioteca personal
            </p>
            <p className="text-xs text-muted-foreground">
              Inicia sesión para crear playlists propias y guardar tus canciones favoritas.
            </p>
          </div>
          <LoginModal>
            <Button size="sm" className="shrink-0 font-semibold">
              Iniciar sesión
            </Button>
          </LoginModal>
        </div>
      )}

      {/* Estado de error real diferenciado de estado vacío */}
      {session && libraryError && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-destructive/35 bg-destructive/10 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm text-foreground">
            <AlertCircle className="size-4 text-destructive shrink-0" />
            <span>{libraryError}</span>
          </div>
          <Button variant="outline" size="sm" onClick={refreshLibrary}>
            <RefreshCw className="size-4" />
            Reintentar
          </Button>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6 bg-muted p-1 h-10 rounded-lg">
          <TabsTrigger value="favorites" className="rounded-md px-3.5 text-sm gap-2">
            <Heart className="size-4" />
            <span>Favoritos</span>
            <span className="text-xs text-muted-foreground tabular-nums">
              ({likedTracks.length})
            </span>
          </TabsTrigger>
          <TabsTrigger value="playlists" className="rounded-md px-3.5 text-sm gap-2">
            <ListMusic className="size-4" />
            <span>Playlists</span>
            <span className="text-xs text-muted-foreground tabular-nums">
              ({playlists.length})
            </span>
          </TabsTrigger>
          <TabsTrigger value="collections" className="rounded-md px-3.5 text-sm gap-2">
            <Compass className="size-4" />
            <span>Mezclas</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab Favoritos */}
        <TabsContent value="favorites">
          {libraryLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 rounded-xl bg-card border border-border animate-pulse"
                />
              ))}
            </div>
          ) : likedTracks.length > 0 ? (
            <div className="space-y-2">
              {likedTracks.map((track) => {
                const trackId = getCanonicalTrackId(track);
                const coverUrl =
                  track.image_url || track.album?.images?.[0]?.url || '';
                const artistLabel =
                  track.artist ||
                  track.artists?.map((a) => a.name).join(', ') ||
                  'Artista';
                const isCurrent =
                  !!currentTrack && getCanonicalTrackId(currentTrack) === trackId;

                return (
                  <div
                    key={trackId}
                    className={`group flex items-center gap-2 p-2.5 rounded-xl border transition-colors duration-150 ${
                      isCurrent
                        ? 'bg-primary/10 border-primary/40'
                        : 'bg-card border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handlePlay(track)}
                      aria-label={`${isCurrent && isPlaying ? 'Pausar' : 'Reproducir'} ${track.name}`}
                      className="flex-1 flex items-center gap-3.5 min-w-0 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg p-0.5"
                    >
                      <div className="relative size-12 rounded-lg overflow-hidden bg-muted shrink-0">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={track.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <Disc3 className="size-5" />
                          </div>
                        )}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 transition-opacity duration-150">
                          {isCurrent && isPlaying ? (
                            <Pause className="size-4 fill-white text-white" />
                          ) : (
                            <Play className="size-4 fill-white text-white ml-0.5" />
                          )}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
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

                    <div className="flex items-center gap-1 shrink-0">
                      <AddToPlaylistPopover track={track} />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Quitar ${track.name} de favoritos`}
                        className="size-10 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
                        onClick={() => toggleTrackLike(track, { offerUndo: true })}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center p-10 bg-card rounded-xl border border-border space-y-3">
              <p className="text-sm font-medium text-foreground">
                Aún no tienes canciones favoritas guardadas.
              </p>
              <p className="text-xs text-muted-foreground">
                Marca el corazón en cualquier pista para añadirla aquí al instante.
              </p>
              {onNavigate && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('search')}
                >
                  Buscar canciones
                </Button>
              )}
            </div>
          )}
        </TabsContent>

        {/* Tab Playlists reales del usuario */}
        <TabsContent value="playlists">
          {libraryLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 rounded-xl bg-card border border-border animate-pulse"
                />
              ))}
            </div>
          ) : playlists.length > 0 ? (
            <div className="space-y-2">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="group flex items-center gap-2 p-2.5 rounded-xl border border-border bg-card [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60 transition-colors duration-150"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate?.(`playlist-id:${playlist.id}`)}
                    className="flex-1 flex items-center gap-3.5 min-w-0 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg p-0.5"
                  >
                    <div className="size-12 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                      <ListMusic className="size-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-foreground text-sm font-semibold truncate">
                        {playlist.name}
                      </h3>
                      <p className="text-muted-foreground text-xs truncate">
                        {playlist.description || 'Playlist personal'} ·{' '}
                        <span className="tabular-nums">
                          {playlist.track_count ?? 0}{' '}
                          {playlist.track_count === 1 ? 'canción' : 'canciones'}
                        </span>
                      </p>
                    </div>
                  </button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar playlist ${playlist.name}`}
                    className="size-10 shrink-0 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
                    onClick={() => deleteUserPlaylistWithUndo(playlist)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-10 bg-card rounded-xl border border-border space-y-3">
              <p className="text-sm font-medium text-foreground">
                Aún no has creado ninguna playlist.
              </p>
              {session && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreating(true)}
                >
                  <Plus className="size-4" />
                  Crear mi primera playlist
                </Button>
              )}
            </div>
          )}
        </TabsContent>

        {/* Tab Mezclas editoriales (accesible en móvil 390px) */}
        <TabsContent value="collections">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EDITORIAL_MIXES.map((mix) => (
              <button
                key={mix.name}
                type="button"
                onClick={() => onNavigate?.(`playlist:${mix.name}`)}
                className="flex items-center gap-3.5 p-3 rounded-xl border border-border bg-card text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60"
              >
                <img
                  src={mix.cover}
                  alt={mix.name}
                  className="size-12 rounded-lg object-cover border border-border shrink-0"
                />
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{mix.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {mix.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
