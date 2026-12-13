import React, { createContext, ReactNode, useContext, useState } from 'react';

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

interface MusicContextType {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  volume: number;
  isShuffle: boolean;
  isRepeat: boolean;
  setCurrentTrack: (track: Track | null) => void;
  playTrack: (track: Track, trackList?: Track[]) => void;
  playNext: () => void;
  playPrevious: () => void;
  setIsPlaying: (playing: boolean) => void;
  setVolume: (volume: number) => void;
  togglePlay: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  const playTrack = (track: Track, trackList?: Track[]) => {
    if (trackList && trackList.length > 0) {
      setQueue(trackList);
    } else if (queue.length === 0) {
      setQueue([track]);
    }
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const playNext = () => {
    if (!currentTrack || queue.length === 0) return;
    if (isShuffle && queue.length > 1) {
      const candidates = queue.filter((t) => t.id !== currentTrack.id);
      const random = candidates[Math.floor(Math.random() * candidates.length)];
      if (random) {
        setCurrentTrack(random);
        setIsPlaying(true);
        return;
      }
    }
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const next = queue[(idx + 1) % queue.length];
    if (next) {
      setCurrentTrack(next);
      setIsPlaying(true);
    }
  };

  const playPrevious = () => {
    if (!currentTrack || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) {
      setCurrentTrack(prev);
      setIsPlaying(true);
    }
  };

  const togglePlay = () => setIsPlaying((prev) => !prev);
  const toggleShuffle = () => setIsShuffle((prev) => !prev);
  const toggleRepeat = () => setIsRepeat((prev) => !prev);

  return (
    <MusicContext.Provider
      value={{
        currentTrack,
        queue,
        isPlaying,
        volume,
        isShuffle,
        isRepeat,
        setCurrentTrack,
        playTrack,
        playNext,
        playPrevious,
        setIsPlaying,
        setVolume,
        togglePlay,
        toggleShuffle,
        toggleRepeat,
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
