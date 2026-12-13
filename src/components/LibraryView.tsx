import { Disc3, Heart, ListMusic, Loader2, Play, Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useId, useState } from 'react';
import { toast } from 'sonner@2.0.3';
import { musicApi } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { Track, useMusic } from '../store/musicStore';
import { LoginModal } from './auth/LoginModal';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface LibraryViewProps {
  onNavigate?: (view: string) => void;
}

export function LibraryView({ onNavigate }: LibraryViewProps) {
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [likedTracks, setLikedTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const nameInputId = useId();
  const descInputId = useId();

  const { currentTrack, playTrack, togglePlay } = useMusic();
  const { session, user, refreshUserStats } = useAuth();

  const loadLibrary = async () => {
    setIsLoading(true);
    try {
      const [playlistsData, likedData] = await Promise.all([
        musicApi.getPlaylists(session?.access_token),
        session ? musicApi.getLikedTracks(session.access_token) : Promise.resolve([]),
      ]);
      setPlaylists(playlistsData);
      setLikedTracks(likedData);
    } catch {
      setPlaylists([]);
      setLikedTracks([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLibrary();
  }, [session]);

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !user) return;
    if (!newName.trim()) {
      toast.error('Escribe un nombre para la playlist.');
      return;
    }

    setCreating(true);
    try {
      const created = await musicApi.createPlaylist(
        newName.trim(),
        newDescription.trim(),
        user.id,
        session.access_token
      );
      setPlaylists((prev) => [created, ...prev]);
      setNewName('');
      setNewDescription('');
      setCreateOpen(false);
      toast.success('Playlist creada en PostgreSQL.');
      refreshUserStats();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo crear la playlist.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeletePlaylist = async (e: React.MouseEvent, playlistId: string) => {
    e.stopPropagation();
    if (!session) return;
    try {
      await musicApi.deletePlaylist(playlistId, session.access_token);
      setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      toast.success('Playlist eliminada.');
      refreshUserStats();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo eliminar la playlist.');
    }
  };

  const handleRemoveLiked = async (e: React.MouseEvent, trackId: string) => {
    e.stopPropagation();
    if (!session) return;
    try {
      await musicApi.unlikeTrack(session.access_token, trackId);
      setLikedTracks((prev) =>
        prev.filter((t) => (t.spotify_id || t.id) !== trackId)
      );
      refreshUserStats();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo quitar de favoritos.');
    }
  };

  const handlePlay = (track: Track) => {
    if (currentTrack?.id === track.id) {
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
            Playlists creadas por ti y canciones marcadas con me gusta.
          </p>
        </div>

        {session ? (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="font-semibold">
                <Plus className="size-4" />
                Nueva playlist
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="font-display text-xl font-bold">
                  Crear nueva playlist
                </DialogTitle>
                <DialogDescription>
                  Se guardará directamente en tu base de datos PostgreSQL local.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreatePlaylist} className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <label htmlFor={nameInputId} className="text-sm font-medium text-foreground block">
                    Nombre
                  </label>
                  <Input
                    id={nameInputId}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej. Noche de estudio"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor={descInputId} className="text-sm font-medium text-foreground block">
                    Descripción (opcional)
                  </label>
                  <Input
                    id={descInputId}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Beats tranquilos y synthwave"
                  />
                </div>
                <DialogFooter className="pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setCreateOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={creating || !newName.trim()}>
                    {creating && <Loader2 className="size-4 animate-spin" />}
                    Guardar playlist
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        ) : (
          <LoginModal>
            <Button size="sm" className="font-semibold">
              Iniciar sesión
            </Button>
          </LoginModal>
        )}
      </div>

      {!session && (
        <div className="p-4 bg-secondary/60 border border-border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-foreground">
            Inicia sesión para crear playlists propias y sincronizar tus canciones favoritas.
          </p>
          <LoginModal>
            <Button variant="outline" size="sm" className="shrink-0">
              Entrar ahora
            </Button>
          </LoginModal>
        </div>
      )}

      <Tabs defaultValue="favorites" className="w-full">
        <TabsList className="mb-6 bg-muted p-1 h-10 rounded-lg">
          <TabsTrigger value="favorites" className="rounded-md px-4 text-sm gap-2">
            <Heart className="size-4" />
            <span>Favoritos</span>
            <span className="text-xs text-muted-foreground tabular-nums">
              ({likedTracks.length})
            </span>
          </TabsTrigger>
          <TabsTrigger value="playlists" className="rounded-md px-4 text-sm gap-2">
            <ListMusic className="size-4" />
            <span>Playlists</span>
            <span className="text-xs text-muted-foreground tabular-nums">
              ({playlists.length})
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="favorites">
          {isLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-18 rounded-xl bg-card border border-border animate-pulse"
                />
              ))}
            </div>
          ) : likedTracks.length > 0 ? (
            <div className="space-y-2">
              {likedTracks.map((track) => {
                const trackId = track.spotify_id || track.id;
                const coverUrl =
                  track.image_url || track.album?.images?.[0]?.url || '';
                const artistLabel =
                  track.artist ||
                  track.artists?.map((a) => a.name).join(', ') ||
                  'Artista';
                const isCurrent = currentTrack?.id === track.id;

                return (
                  <div
                    key={trackId}
                    role="button"
                    tabIndex={0}
                    onClick={() => handlePlay(track)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePlay(track);
                      }
                    }}
                    className={`group flex items-center gap-3.5 p-3 rounded-xl border pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isCurrent
                        ? 'bg-primary/10 border-primary/40'
                        : 'bg-card border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60'
                    }`}
                  >
                    <div className="relative size-13 rounded-lg overflow-hidden bg-muted shrink-0">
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
                        <Play className="size-4 fill-white text-white ml-0.5" />
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3
                        className={`truncate text-sm font-semibold ${
                          isCurrent ? 'text-primary' : 'text-foreground'
                        }`}
                      >
                        {track.name}
                      </h3>
                      <p className="text-muted-foreground text-xs truncate">
                        {artistLabel}
                      </p>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Quitar de favoritos"
                      className="size-9 text-muted-foreground hover:text-destructive"
                      onClick={(e) => handleRemoveLiked(e, trackId)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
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
                Explora el catálogo y pulsa el icono de corazón en cualquier canción.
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

        <TabsContent value="playlists">
          {isLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-18 rounded-xl bg-card border border-border animate-pulse"
                />
              ))}
            </div>
          ) : playlists.length > 0 ? (
            <div className="space-y-2">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate?.(`playlist:${playlist.name}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate?.(`playlist:${playlist.name}`);
                    }
                  }}
                  className="group flex items-center gap-4 p-3 rounded-xl border border-border bg-card pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/60"
                >
                  <div className="size-13 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                    <ListMusic className="size-6" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-foreground text-sm font-semibold truncate">
                      {playlist.name}
                    </h3>
                    <p className="text-muted-foreground text-xs truncate">
                      {playlist.description || 'Playlist personal'}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar playlist ${playlist.name}`}
                    className="size-9 text-muted-foreground hover:text-destructive"
                    onClick={(e) => handleDeletePlaylist(e, playlist.id)}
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
                  onClick={() => setCreateOpen(true)}
                >
                  <Plus className="size-4" />
                  Crear mi primera playlist
                </Button>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
