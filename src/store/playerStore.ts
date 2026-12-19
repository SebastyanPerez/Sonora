import { create } from 'zustand';

export interface Track {
  id: string;
  row_id?: number;
  spotify_id?: string;
  isLocal?: boolean;
  name: string;
  artist?: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  image_url?: string;
  duration_ms?: number;
  preview_url: string | null;
}

export function getCanonicalTrackId(
  track: Pick<Track, 'id' | 'spotify_id'>
): string {
  return String(track.spotify_id || track.id);
}

interface PlayerState {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  currentTime: number;
  setCurrentTrack: (track: Track | null) => void;
  setCurrentTime: (time: number) => void;
  playTrack: (track: Track, trackList?: Track[]) => void;
  playNext: () => void;
  playPrevious: () => void;
  setIsPlaying: (playing: boolean) => void;
  setVolume: (volume: number) => void;
  setIsMuted: (muted: boolean) => void;
  toggleMute: () => void;
  togglePlay: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  isPlaying: false,
  volume: 0.75,
  isMuted: false,
  isShuffle: false,
  isRepeat: false,
  currentTime: 0,

  setCurrentTrack: (track) => set({ currentTrack: track, currentTime: 0 }),
  setCurrentTime: (currentTime) => set({ currentTime }),

  playTrack: (track, trackList) => {
    const currentQueue = get().queue;
    const nextQueue =
      trackList && trackList.length > 0
        ? trackList
        : currentQueue.length === 0
        ? [track]
        : currentQueue;
    set({
      currentTrack: track,
      queue: nextQueue,
      isPlaying: true,
      currentTime: 0,
    });
  },

  playNext: () => {
    const { currentTrack, queue, isShuffle } = get();
    if (!currentTrack || queue.length === 0) return;

    const currentId = getCanonicalTrackId(currentTrack);
    if (isShuffle && queue.length > 1) {
      const candidates = queue.filter((t) => getCanonicalTrackId(t) !== currentId);
      const random = candidates[Math.floor(Math.random() * candidates.length)];
      if (random) {
        set({ currentTrack: random, isPlaying: true });
        return;
      }
    }

    const idx = queue.findIndex((t) => getCanonicalTrackId(t) === currentId);
    const next = queue[(idx + 1) % queue.length];
    if (next) {
      set({ currentTrack: next, isPlaying: true });
    }
  },

  playPrevious: () => {
    const { currentTrack, queue } = get();
    if (!currentTrack || queue.length === 0) return;

    const currentId = getCanonicalTrackId(currentTrack);
    const idx = queue.findIndex((t) => getCanonicalTrackId(t) === currentId);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) {
      set({ currentTrack: prev, isPlaying: true });
    }
  },

  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setVolume: (volume) => set({ volume }),
  setIsMuted: (muted) => set({ isMuted: muted }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),
  toggleRepeat: () => set((state) => ({ isRepeat: !state.isRepeat })),
}));
