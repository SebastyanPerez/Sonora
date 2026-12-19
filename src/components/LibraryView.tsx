import {
  AlertCircle,
  Compass,
  Disc3,
  HardDrive,
  Heart,
  ListMusic,
  Loader2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { useLocalTracksStore } from '../store/localTracksStore';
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

  const localTracks = useLocalTracksStore((s) => s.localTracks);
  const addLocalFiles = useLocalTracksStore((s) => s.addLocalFiles);
  const removeLocalTrack = useLocalTracksStore((s) => s.removeLocalTrack);
  const clearLocalTracks = useLocalTracksStore((s) => s.clearLocalTracks);

  const [activeTab, setActiveTab] = useState<string>(
    initialCreating ? 'playlists' : 'favorites'
  );
  const [isCreating, setIsCreating] = useState(initialCreating);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [importingLocal, setImportingLocal] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const handlePlay = (track: Track, list: Track[] = likedTracks) => {
    const id = getCanonicalTrackId(track);
    if (currentTrack && getCanonicalTrackId(currentTrack) === id) {
      togglePlay();
    } else {
      playTrack(track, list);
    }
  };

  const handleImportLocalFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    setImportingLocal(true);
    try {
      const added = await addLocalFiles(files);
      if (added.length === 0) {
        toast.info('Selecciona archivos de audio válidos (.mp3, .wav, .flac, .ogg, .m4a).');
      } else {
        toast.success(
          added.length === 1
            ? `“${added[0].name}” agregada a tu biblioteca local.`
            : `${added.length} canciones locales listas para reproducir completas.`
        );
      }
    } finally {
      setImportingLocal(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatLocalDuration = (ms?: number) => {
    if (!ms || !Number.isFinite(ms)) return '--:--';
    const totalSec = Math.floor(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-7 space-y-5 md:space-y-6 overflow-x-hidden">
      <div className="flex items-start sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground truncate">
            Tu biblioteca
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Tus canciones con me gusta, playlists personales y archivos locales.
          </p>
        </div>

        {session && !isCreating && (
          <Button
            size="sm"
            className="font-semibold shrink-0 rounded-full px-3.5"
            onClick={() => {
              setActiveTab('playlists');
              setIsCreating(true);
            }}
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Nueva playlist</span>
            <span className="sm:hidden">Nueva</span>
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full min-w-0">
        <div className="w-full overflow-x-auto scrollbar-hide pb-1 mb-4">
          <TabsList className="bg-muted p-1 h-10 rounded-xl inline-flex w-max min-w-full sm:w-auto sm:min-w-0">
            <TabsTrigger
              value="favorites"
              className="rounded-lg px-3 text-xs sm:text-sm gap-1.5 shrink-0"
            >
              <Heart className="size-3.5 sm:size-4" />
              <span>Favoritos</span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                ({likedTracks.length})
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="playlists"
              className="rounded-lg px-3 text-xs sm:text-sm gap-1.5 shrink-0"
            >
              <ListMusic className="size-3.5 sm:size-4" />
              <span>Playlists</span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                ({playlists.length})
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="collections"
              className="rounded-lg px-3 text-xs sm:text-sm gap-1.5 shrink-0"
            >
              <Compass className="size-3.5 sm:size-4" />
              <span>Mezclas</span>
            </TabsTrigger>
            <TabsTrigger
              value="local"
              className="rounded-lg px-3 text-xs sm:text-sm gap-1.5 shrink-0"
            >
              <HardDrive className="size-3.5 sm:size-4" />
              <span>Locales</span>
              {localTracks.length > 0 && (
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  ({localTracks.length})
                </span>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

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

        {/* Tab Archivos Locales (BYOS sin límite de 30s, funciona incluso sin sesión) */}
        <TabsContent value="local" className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.ogg,.flac,.m4a,.aac,.opus"
            multiple
            className="hidden"
            onChange={(e) => handleImportLocalFiles(e.target.files)}
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFiles(true);
            }}
            onDragLeave={() => setIsDraggingFiles(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFiles(false);
              handleImportLocalFiles(e.dataTransfer.files);
            }}
            className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
              isDraggingFiles
                ? 'border-brand bg-brand/10'
                : 'border-border bg-card/70'
            }`}
          >
            <div className="mx-auto size-11 rounded-xl bg-primary/15 text-primary flex items-center justify-center mb-3">
              {importingLocal ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <Upload className="size-5" />
              )}
            </div>
            <h3 className="font-display text-base font-bold text-foreground">
              Reproduce tu música local completa
            </h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
              Arrastra archivos MP3, FLAC, WAV, OGG o M4A aquí. Se reproducen en tu navegador sin subirse a ningún servidor y sin límite de 30 segundos.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              <Button
                type="button"
                size="sm"
                disabled={importingLocal}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-4" />
                Elegir archivos
              </Button>
              {localTracks.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    clearLocalTracks();
                    toast('Lista de archivos locales limpiada.');
                  }}
                >
                  Limpiar lista
                </Button>
              )}
            </div>
          </div>

          {localTracks.length > 0 && (
            <div className="space-y-2">
              {localTracks.map((track) => {
                const trackId = getCanonicalTrackId(track);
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
                      onClick={() => handlePlay(track, localTracks)}
                      aria-label={`${isCurrent && isPlaying ? 'Pausar' : 'Reproducir'} ${track.name}`}
                      className="flex-1 flex items-center gap-3.5 min-w-0 text-left pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg p-0.5"
                    >
                      <div className="relative size-11 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0 border border-border">
                        <HardDrive className="size-4" />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 transition-opacity duration-150">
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
                              isCurrent ? 'text-brand' : 'text-foreground'
                            }`}
                          >
                            {track.name}
                          </h3>
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                            Local
                          </span>
                        </div>
                        <p className="text-muted-foreground text-xs truncate">
                          {track.artist || 'Archivo local'}
                        </p>
                      </div>
                    </button>

                    <span className="text-xs text-muted-foreground tabular-nums px-1 shrink-0">
                      {formatLocalDuration(track.duration_ms)}
                    </span>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Quitar ${track.name} de archivos locales`}
                      className="size-9 shrink-0 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
                      onClick={() => removeLocalTrack(trackId)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
