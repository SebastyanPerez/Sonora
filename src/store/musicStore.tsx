import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { toast } from 'sonner';
import { musicApi, UserPlaylist } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import {
  getCanonicalTrackId,
  Track,
  usePlayerStore,
} from './playerStore';

export { getCanonicalTrackId, usePlayerStore };
export type { Track };

interface LibraryContextType {
  likedTracks: Track[];
  likedIds: Set<string>;
  playlists: UserPlaylist[];
  libraryLoading: boolean;
  libraryError: string | null;
  refreshLibrary: () => Promise<void>;
  toggleTrackLike: (track: Track, options?: { offerUndo?: boolean }) => Promise<boolean>;
  createUserPlaylist: (name: string, description?: string) => Promise<UserPlaylist | null>;
  updateUserPlaylist: (
    playlistId: string,
    payload: { name?: string; description?: string }
  ) => Promise<UserPlaylist | null>;
  deleteUserPlaylistWithUndo: (playlist: UserPlaylist) => void;
  addTrackToUserPlaylist: (playlistId: string, track: Track) => Promise<boolean>;
  removeTrackFromUserPlaylistWithUndo: (playlistId: string, track: Track) => void;
  reorderUserPlaylistTracks: (playlistId: string, nextTracks: Track[]) => Promise<boolean>;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const { session, user } = useAuth();
  const queryClient = useQueryClient();
  const token = session?.access_token;

  const pendingLikesRef = useRef<Set<string>>(new Set());
  const pendingDeleteActionsRef = useRef<
    Map<string, { timer: number; flush: (keepalive?: boolean) => void }>
  >(new Map());

  const playlistsQueryKey = useMemo(
    () => ['library', 'playlists', token] as const,
    [token]
  );
  const likedQueryKey = useMemo(
    () => ['library', 'liked', token] as const,
    [token]
  );

  const playlistsQuery = useQuery({
    queryKey: playlistsQueryKey,
    queryFn: () => musicApi.getPlaylists(token),
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
  });

  const likedQuery = useQuery({
    queryKey: likedQueryKey,
    queryFn: () => musicApi.getLikedTracks(token!),
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
  });

  const flushPendingDeletes = useCallback((keepalive = false) => {
    pendingDeleteActionsRef.current.forEach(({ timer, flush }) => {
      window.clearTimeout(timer);
      flush(keepalive);
    });
    pendingDeleteActionsRef.current.clear();
  }, []);

  useEffect(() => {
    const onPageHide = () => flushPendingDeletes(true);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      flushPendingDeletes(true);
    };
  }, [flushPendingDeletes, token]);

  const playlists = useMemo(
    () =>
      (playlistsQuery.data || []).filter(
        (p) => !pendingDeleteActionsRef.current.has(p.id)
      ),
    [playlistsQuery.data]
  );

  const likedTracks = useMemo(
    () => (likedQuery.data || []) as Track[],
    [likedQuery.data]
  );

  const likedIds = useMemo(
    () => new Set(likedTracks.map((t) => getCanonicalTrackId(t))),
    [likedTracks]
  );

  const libraryLoading =
    Boolean(token) && (playlistsQuery.isLoading || likedQuery.isLoading);

  const libraryError =
    (playlistsQuery.error as Error | null)?.message ||
    (likedQuery.error as Error | null)?.message ||
    null;

  const refreshLibrary = useCallback(async () => {
    if (!token) return;
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: playlistsQueryKey }),
      queryClient.invalidateQueries({ queryKey: likedQueryKey }),
    ]);
  }, [token, queryClient, playlistsQueryKey, likedQueryKey]);

  const toggleTrackLike = useCallback(
    async (track: Track, options?: { offerUndo?: boolean }): Promise<boolean> => {
      if (!token) {
        toast.info('Inicia sesión para guardar canciones en tus favoritos.');
        return false;
      }

      const trackId = getCanonicalTrackId(track);
      if (pendingLikesRef.current.has(trackId)) {
        return likedIds.has(trackId);
      }

      const wasLiked = likedIds.has(trackId);
      const normalizedTrack: Track = {
        ...track,
        id: trackId,
        spotify_id: trackId,
      };

      pendingLikesRef.current.add(trackId);

      // Actualización optimista inmediata en la caché de React Query
      queryClient.setQueryData<Track[]>(likedQueryKey, (prev = []) =>
        wasLiked
          ? prev.filter((t) => getCanonicalTrackId(t) !== trackId)
          : [
              normalizedTrack,
              ...prev.filter((t) => getCanonicalTrackId(t) !== trackId),
            ]
      );

      try {
        if (wasLiked) {
          await musicApi.unlikeTrack(token, trackId);
          if (options?.offerUndo !== false) {
            toast(`“${track.name}” se quitó de tus favoritos`, {
              action: {
                label: 'Deshacer',
                onClick: async () => {
                  queryClient.setQueryData<Track[]>(likedQueryKey, (prev = []) => [
                    normalizedTrack,
                    ...prev.filter((t) => getCanonicalTrackId(t) !== trackId),
                  ]);
                  try {
                    await musicApi.likeTrack(token, normalizedTrack);
                  } catch {
                    queryClient.setQueryData<Track[]>(likedQueryKey, (prev = []) =>
                      prev.filter((t) => getCanonicalTrackId(t) !== trackId)
                    );
                  }
                },
              },
            });
          }
          return false;
        } else {
          await musicApi.likeTrack(token, normalizedTrack);
          return true;
        }
      } catch (err: any) {
        queryClient.setQueryData<Track[]>(likedQueryKey, (prev = []) =>
          wasLiked
            ? [normalizedTrack, ...prev]
            : prev.filter((t) => getCanonicalTrackId(t) !== trackId)
        );
        toast.error(err?.message || 'No se pudo actualizar tus favoritos.');
        return wasLiked;
      } finally {
        pendingLikesRef.current.delete(trackId);
      }
    },
    [token, likedIds, queryClient, likedQueryKey]
  );

  const createUserPlaylist = useCallback(
    async (name: string, description = ''): Promise<UserPlaylist | null> => {
      if (!token || !user) {
        toast.info('Inicia sesión para crear playlists.');
        return null;
      }
      const cleanName = name.trim();
      if (!cleanName) return null;

      try {
        const created = await musicApi.createPlaylist(
          cleanName,
          description.trim(),
          user.id,
          token
        );
        queryClient.setQueryData<UserPlaylist[]>(playlistsQueryKey, (prev = []) => [
          created,
          ...prev,
        ]);
        toast.success(`Playlist “${created.name}” creada.`);
        return created;
      } catch (err: any) {
        toast.error(err?.message || 'No se pudo crear la playlist.');
        return null;
      }
    },
    [token, user, queryClient, playlistsQueryKey]
  );

  const updateUserPlaylist = useCallback(
    async (
      playlistId: string,
      payload: { name?: string; description?: string }
    ): Promise<UserPlaylist | null> => {
      if (!token) return null;
      try {
        const updated = await musicApi.updatePlaylist(playlistId, payload, token);
        queryClient.setQueryData<UserPlaylist[]>(playlistsQueryKey, (prev = []) =>
          prev.map((p) => (p.id === playlistId ? { ...p, ...updated } : p))
        );
        queryClient.setQueryData<UserPlaylist>(
          ['playlist-detail', playlistId, token],
          updated
        );
        toast.success('Playlist actualizada.');
        return updated;
      } catch (err: any) {
        toast.error(err?.message || 'No se pudo actualizar la playlist.');
        return null;
      }
    },
    [token, queryClient, playlistsQueryKey]
  );

  const deleteUserPlaylistWithUndo = useCallback(
    (playlist: UserPlaylist) => {
      if (!token) return;

      const existing = pendingDeleteActionsRef.current.get(playlist.id);
      if (existing) {
        window.clearTimeout(existing.timer);
        pendingDeleteActionsRef.current.delete(playlist.id);
      }

      queryClient.setQueryData<UserPlaylist[]>(playlistsQueryKey, (prev = []) =>
        prev.filter((p) => p.id !== playlist.id)
      );

      let committed = false;
      const executeDelete = (keepalive = false) => {
        if (committed) return;
        committed = true;
        pendingDeleteActionsRef.current.delete(playlist.id);
        musicApi
          .deletePlaylist(playlist.id, token, keepalive)
          .then(() => {
            queryClient.removeQueries({
              queryKey: ['playlist-detail', playlist.id, token],
            });
          })
          .catch((err: any) => {
            if (!keepalive) {
              queryClient.setQueryData<UserPlaylist[]>(playlistsQueryKey, (prev = []) =>
                prev.some((p) => p.id === playlist.id) ? prev : [playlist, ...prev]
              );
              toast.error(err?.message || 'No se pudo eliminar la playlist.');
            }
          });
      };

      const timer = window.setTimeout(() => executeDelete(false), 4500);
      pendingDeleteActionsRef.current.set(playlist.id, { timer, flush: executeDelete });

      toast(`Playlist “${playlist.name}” eliminada`, {
        duration: 4500,
        action: {
          label: 'Deshacer',
          onClick: () => {
            const active = pendingDeleteActionsRef.current.get(playlist.id);
            if (active) {
              window.clearTimeout(active.timer);
              pendingDeleteActionsRef.current.delete(playlist.id);
              committed = true;
            }
            queryClient.setQueryData<UserPlaylist[]>(playlistsQueryKey, (prev = []) =>
              prev.some((p) => p.id === playlist.id) ? prev : [playlist, ...prev]
            );
          },
        },
      });
    },
    [token, queryClient, playlistsQueryKey]
  );

  const addTrackToUserPlaylist = useCallback(
    async (playlistId: string, track: Track): Promise<boolean> => {
      if (!token) {
        toast.info('Inicia sesión para agregar canciones a tus playlists.');
        return false;
      }
      try {
        await musicApi.addTrackToPlaylist(playlistId, track, token);
        queryClient.setQueryData<UserPlaylist[]>(playlistsQueryKey, (prev = []) =>
          prev.map((p) =>
            p.id === playlistId
              ? { ...p, track_count: (p.track_count || 0) + 1 }
              : p
          )
        );
        queryClient.invalidateQueries({
          queryKey: ['playlist-detail', playlistId, token],
        });
        const targetName =
          playlists.find((p) => p.id === playlistId)?.name || 'playlist';
        toast.success(`Agregada a “${targetName}”.`);
        return true;
      } catch (err: any) {
        toast.error(err?.message || 'No se pudo agregar la canción a la playlist.');
        return false;
      }
    },
    [token, playlists, queryClient, playlistsQueryKey]
  );

  const removeTrackFromUserPlaylistWithUndo = useCallback(
    (playlistId: string, track: Track) => {
      if (!token) return;
      const trackId = getCanonicalTrackId(track);
      const rowId = track.row_id;
      const detailKey = ['playlist-detail', playlistId, token] as const;
      const timerKey =
        rowId !== undefined ? `${playlistId}:row:${rowId}` : `${playlistId}:${trackId}`;

      const existing = pendingDeleteActionsRef.current.get(timerKey);
      if (existing) {
        window.clearTimeout(existing.timer);
        pendingDeleteActionsRef.current.delete(timerKey);
      }

      const matchesTrack = (t: Track) =>
        rowId !== undefined ? t.row_id === rowId : getCanonicalTrackId(t) === trackId;

      // Actualización optimista inmediata en detalle + contador del sidebar
      queryClient.setQueryData<UserPlaylist>(detailKey, (prev) => {
        if (!prev) return prev;
        const nextTracks = (prev.tracks || []).filter((t: Track) => !matchesTrack(t));
        return {
          ...prev,
          tracks: nextTracks,
          track_count: nextTracks.length,
        };
      });
      queryClient.setQueryData<UserPlaylist[]>(playlistsQueryKey, (prev = []) =>
        prev.map((p) =>
          p.id === playlistId
            ? { ...p, track_count: Math.max(0, (p.track_count || 1) - 1) }
            : p
        )
      );

      let committed = false;
      const executeRemove = (keepalive = false) => {
        if (committed) return;
        committed = true;
        pendingDeleteActionsRef.current.delete(timerKey);
        musicApi
          .removeTrackFromPlaylist(playlistId, trackId, token, rowId, keepalive)
          .catch((err: any) => {
            if (!keepalive) {
              queryClient.invalidateQueries({ queryKey: detailKey });
              queryClient.invalidateQueries({ queryKey: playlistsQueryKey });
              toast.error(err?.message || 'No se pudo quitar la canción de la playlist.');
            }
          });
      };

      const timer = window.setTimeout(() => executeRemove(false), 4500);
      pendingDeleteActionsRef.current.set(timerKey, { timer, flush: executeRemove });

      toast(`“${track.name}” se quitó de la playlist`, {
        duration: 4500,
        action: {
          label: 'Deshacer',
          onClick: () => {
            const active = pendingDeleteActionsRef.current.get(timerKey);
            if (active) {
              window.clearTimeout(active.timer);
              pendingDeleteActionsRef.current.delete(timerKey);
              committed = true;
            }
            queryClient.setQueryData<UserPlaylist>(detailKey, (prev) => {
              if (!prev) return prev;
              const alreadyPresent = (prev.tracks || []).some((t: Track) => matchesTrack(t));
              const nextTracks = alreadyPresent
                ? prev.tracks || []
                : [...(prev.tracks || []), track];
              return {
                ...prev,
                tracks: nextTracks,
                track_count: nextTracks.length,
              };
            });
            queryClient.setQueryData<UserPlaylist[]>(playlistsQueryKey, (prev = []) =>
              prev.map((p) =>
                p.id === playlistId
                  ? { ...p, track_count: (p.track_count || 0) + 1 }
                  : p
              )
            );
          },
        },
      });
    },
    [token, queryClient, playlistsQueryKey]
  );

  const reorderUserPlaylistTracks = useCallback(
    async (playlistId: string, nextTracks: Track[]): Promise<boolean> => {
      if (!token) return false;
      const rowIds = nextTracks
        .map((t) => t.row_id)
        .filter((id): id is number => typeof id === 'number' && id > 0);
      if (rowIds.length !== nextTracks.length || rowIds.length === 0) {
        return false;
      }

      const detailKey = ['playlist-detail', playlistId, token] as const;
      const previous = queryClient.getQueryData<UserPlaylist>(detailKey);

      // Actualización optimista inmediata
      queryClient.setQueryData<UserPlaylist>(detailKey, (prev) =>
        prev ? { ...prev, tracks: nextTracks, track_count: nextTracks.length } : prev
      );

      try {
        const updated = await musicApi.reorderPlaylistTracks(playlistId, rowIds, token);
        queryClient.setQueryData<UserPlaylist>(detailKey, updated);
        return true;
      } catch (err: any) {
        if (previous) {
          queryClient.setQueryData<UserPlaylist>(detailKey, previous);
        } else {
          queryClient.invalidateQueries({ queryKey: detailKey });
        }
        toast.error(err?.message || 'No se pudo guardar el nuevo orden de la playlist.');
        return false;
      }
    },
    [token, queryClient]
  );

  const value = useMemo<LibraryContextType>(
    () => ({
      likedTracks,
      likedIds,
      playlists,
      libraryLoading,
      libraryError,
      refreshLibrary,
      toggleTrackLike,
      createUserPlaylist,
      updateUserPlaylist,
      deleteUserPlaylistWithUndo,
      addTrackToUserPlaylist,
      removeTrackFromUserPlaylistWithUndo,
      reorderUserPlaylistTracks,
    }),
    [
      likedTracks,
      likedIds,
      playlists,
      libraryLoading,
      libraryError,
      refreshLibrary,
      toggleTrackLike,
      createUserPlaylist,
      updateUserPlaylist,
      deleteUserPlaylistWithUndo,
      addTrackToUserPlaylist,
      removeTrackFromUserPlaylistWithUndo,
      reorderUserPlaylistTracks,
    ]
  );

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}

/**
 * Hook de biblioteca (React Query). Para estado de alta frecuencia del reproductor
 * (volume, isPlaying, currentTrack), usa selectores atómicos en `usePlayerStore`.
 */
export function useMusic() {
  const context = useContext(LibraryContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
}
