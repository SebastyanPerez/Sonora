import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { toast } from 'sonner';
import { musicApi, UserPlaylist } from '../api/client';
import { useAuth } from '../contexts/AuthContext';

export interface Track {
  id: string;
  spotify_id?: string;
  name: string;
  artist?: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  image_url?: string;
  duration_ms?: number;
  preview_url: string | null;
}

export function getCanonicalTrackId(track: Pick<Track, 'id' | 'spotify_id'>): string {
  return String(track.spotify_id || track.id);
}

interface MusicContextType {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  likedTracks: Track[];
  likedIds: Set<string>;
  playlists: UserPlaylist[];
  libraryLoading: boolean;
  libraryError: string | null;
  setCurrentTrack: (track: Track | null) => void;
  playTrack: (track: Track, trackList?: Track[]) => void;
  playNext: () => void;
  playPrevious: () => void;
  setIsPlaying: (playing: boolean) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setIsMuted: (muted: boolean) => void;
  togglePlay: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  refreshLibrary: () => Promise<void>;
  toggleTrackLike: (track: Track, options?: { offerUndo?: boolean }) => Promise<boolean>;
  createUserPlaylist: (name: string, description?: string) => Promise<UserPlaylist | null>;
  deleteUserPlaylistWithUndo: (playlist: UserPlaylist) => void;
  addTrackToUserPlaylist: (playlistId: string, track: Track) => Promise<boolean>;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const { session, user, refreshUserStats } = useAuth();

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  const [likedTracks, setLikedTracks] = useState<Track[]>([]);
  const [playlists, setPlaylists] = useState<UserPlaylist[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  const pendingLikesRef = useRef<Set<string>>(new Set());
  const pendingDeleteTimersRef = useRef<Map<string, number>>(new Map());

  const likedIds = useMemo(
    () => new Set(likedTracks.map((t) => getCanonicalTrackId(t))),
    [likedTracks]
  );

  const refreshLibrary = useCallback(async () => {
    if (!session?.access_token) {
      setLikedTracks([]);
      setPlaylists([]);
      setLibraryError(null);
      setLibraryLoading(false);
      return;
    }

    setLibraryLoading(true);
    setLibraryError(null);
    try {
      const [pls, liked] = await Promise.all([
        musicApi.getPlaylists(session.access_token),
        musicApi.getLikedTracks(session.access_token),
      ]);
      setPlaylists(pls.filter((p) => !pendingDeleteTimersRef.current.has(p.id)));
      setLikedTracks(liked);
    } catch (err: any) {
      setLibraryError(
        err?.message || 'No pudimos sincronizar tu biblioteca en este momento.'
      );
    } finally {
      setLibraryLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  useEffect(() => {
    return () => {
      pendingDeleteTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      pendingDeleteTimersRef.current.clear();
    };
  }, []);

  const playTrack = (track: Track, trackList?: Track[]) => {
    if (trackList && trackList.length > 0) {
      setQueue(trackList);
    } else if (queue.length === 0) {
      setQueue([track]);
    }
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const playNext = useCallback(() => {
    if (!currentTrack || queue.length === 0) return;
    const currentId = getCanonicalTrackId(currentTrack);
    if (isShuffle && queue.length > 1) {
      const candidates = queue.filter((t) => getCanonicalTrackId(t) !== currentId);
      const random = candidates[Math.floor(Math.random() * candidates.length)];
      if (random) {
        setCurrentTrack(random);
        setIsPlaying(true);
        return;
      }
    }
    const idx = queue.findIndex((t) => getCanonicalTrackId(t) === currentId);
    const next = queue[(idx + 1) % queue.length];
    if (next) {
      setCurrentTrack(next);
      setIsPlaying(true);
    }
  }, [currentTrack, queue, isShuffle]);

  const playPrevious = useCallback(() => {
    if (!currentTrack || queue.length === 0) return;
    const currentId = getCanonicalTrackId(currentTrack);
    const idx = queue.findIndex((t) => getCanonicalTrackId(t) === currentId);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) {
      setCurrentTrack(prev);
      setIsPlaying(true);
    }
  }, [currentTrack, queue]);

  const togglePlay = useCallback(() => setIsPlaying((prev) => !prev), []);
  const toggleMute = useCallback(() => setIsMuted((prev) => !prev), []);
  const toggleShuffle = useCallback(() => setIsShuffle((prev) => !prev), []);
  const toggleRepeat = useCallback(() => setIsRepeat((prev) => !prev), []);

  const toggleTrackLike = useCallback(
    async (track: Track, options?: { offerUndo?: boolean }): Promise<boolean> => {
      if (!session?.access_token) {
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

      // Actualización optimista inmediata (0ms)
      if (wasLiked) {
        setLikedTracks((prev) => prev.filter((t) => getCanonicalTrackId(t) !== trackId));
      } else {
        setLikedTracks((prev) => [
          normalizedTrack,
          ...prev.filter((t) => getCanonicalTrackId(t) !== trackId),
        ]);
      }

      try {
        if (wasLiked) {
          await musicApi.unlikeTrack(session.access_token, trackId);
          refreshUserStats();

          if (options?.offerUndo !== false) {
            toast(`“${track.name}” se quitó de tus favoritos`, {
              action: {
                label: 'Deshacer',
                onClick: async () => {
                  setLikedTracks((prev) => [
                    normalizedTrack,
                    ...prev.filter((t) => getCanonicalTrackId(t) !== trackId),
                  ]);
                  try {
                    await musicApi.likeTrack(session.access_token, normalizedTrack);
                    refreshUserStats();
                  } catch {
                    setLikedTracks((prev) =>
                      prev.filter((t) => getCanonicalTrackId(t) !== trackId)
                    );
                  }
                },
              },
            });
          }
          return false;
        } else {
          await musicApi.likeTrack(session.access_token, normalizedTrack);
          refreshUserStats();
          return true;
        }
      } catch (err: any) {
        // Revertir estado optimista si falló la red
        if (wasLiked) {
          setLikedTracks((prev) => [normalizedTrack, ...prev]);
        } else {
          setLikedTracks((prev) => prev.filter((t) => getCanonicalTrackId(t) !== trackId));
        }
        toast.error(err?.message || 'No se pudo actualizar tus favoritos.');
        return wasLiked;
      } finally {
        pendingLikesRef.current.delete(trackId);
      }
    },
    [session?.access_token, likedIds, refreshUserStats]
  );

  const createUserPlaylist = useCallback(
    async (name: string, description = ''): Promise<UserPlaylist | null> => {
      if (!session?.access_token || !user) {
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
          session.access_token
        );
        setPlaylists((prev) => [created, ...prev]);
        refreshUserStats();
        toast.success(`Playlist “${created.name}” creada.`);
        return created;
      } catch (err: any) {
        toast.error(err?.message || 'No se pudo crear la playlist.');
        return null;
      }
    },
    [session?.access_token, user, refreshUserStats]
  );

  const deleteUserPlaylistWithUndo = useCallback(
    (playlist: UserPlaylist) => {
      if (!session?.access_token) return;

      // Retirar de la UI de inmediato pero diferir el DELETE 4.5s para permitir Undo real
      setPlaylists((prev) => prev.filter((p) => p.id !== playlist.id));

      const timer = window.setTimeout(async () => {
        pendingDeleteTimersRef.current.delete(playlist.id);
        try {
          await musicApi.deletePlaylist(playlist.id, session.access_token);
          refreshUserStats();
        } catch (err: any) {
          setPlaylists((prev) => [playlist, ...prev]);
          toast.error(err?.message || 'No se pudo eliminar la playlist.');
        }
      }, 4500);

      pendingDeleteTimersRef.current.set(playlist.id, timer);

      toast(`Playlist “${playlist.name}” eliminada`, {
        duration: 4500,
        action: {
          label: 'Deshacer',
          onClick: () => {
            const activeTimer = pendingDeleteTimersRef.current.get(playlist.id);
            if (activeTimer) {
              window.clearTimeout(activeTimer);
              pendingDeleteTimersRef.current.delete(playlist.id);
            }
            setPlaylists((prev) =>
              prev.some((p) => p.id === playlist.id) ? prev : [playlist, ...prev]
            );
          },
        },
      });
    },
    [session?.access_token, refreshUserStats]
  );

  const addTrackToUserPlaylist = useCallback(
    async (playlistId: string, track: Track): Promise<boolean> => {
      if (!session?.access_token) {
        toast.info('Inicia sesión para agregar canciones a tus playlists.');
        return false;
      }
      try {
        await musicApi.addTrackToPlaylist(playlistId, track, session.access_token);
        setPlaylists((prev) =>
          prev.map((p) =>
            p.id === playlistId
              ? { ...p, track_count: (p.track_count || 0) + 1 }
              : p
          )
        );
        const targetName =
          playlists.find((p) => p.id === playlistId)?.name || 'playlist';
        toast.success(`Agregada a “${targetName}”.`);
        return true;
      } catch (err: any) {
        toast.error(err?.message || 'No se pudo agregar la canción a la playlist.');
        return false;
      }
    },
    [session?.access_token, playlists]
  );

  return (
    <MusicContext.Provider
      value={{
        currentTrack,
        queue,
        isPlaying,
        volume,
        isMuted,
        isShuffle,
        isRepeat,
        likedTracks,
        likedIds,
        playlists,
        libraryLoading,
        libraryError,
        setCurrentTrack,
        playTrack,
        playNext,
        playPrevious,
        setIsPlaying,
        setVolume,
        toggleMute,
        setIsMuted,
        togglePlay,
        toggleShuffle,
        toggleRepeat,
        refreshLibrary,
        toggleTrackLike,
        createUserPlaylist,
        deleteUserPlaylistWithUndo,
        addTrackToUserPlaylist,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
}
