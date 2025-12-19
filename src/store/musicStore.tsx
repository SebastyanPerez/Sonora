import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Track {
    id: string;
    name: string;
    artists: { name: string }[];
    album: { name: string; images: { url: string }[] };
    preview_url: string | null;
}

interface MusicContextType {
    currentTrack: Track | null;
    isPlaying: boolean;
    volume: number;
    setCurrentTrack: (track: Track | null) => void;
    setIsPlaying: (playing: boolean) => void;
    setVolume: (volume: number) => void;
    togglePlay: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
    const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(0.7);

    const togglePlay = () => setIsPlaying(!isPlaying);

    return (
        <MusicContext.Provider value={{
            currentTrack,
            isPlaying,
            volume,
            setCurrentTrack,
            setIsPlaying,
            setVolume,
            togglePlay,
        }}>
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
