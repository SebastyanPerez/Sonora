import { Play, Pause, SkipBack, SkipForward, Volume2, Heart, Repeat, Shuffle } from 'lucide-react';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { useRef, useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { musicApi } from '../api/client';
import { useMusic } from '../store/musicStore';

export function MusicPlayer() {
  const { currentTrack, isPlaying, volume, togglePlay, setVolume } = useMusic();
  const { session } = useAuth();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    checkIfLiked();
  }, [currentTrack, session]);

  const checkIfLiked = async () => {
    if (!currentTrack || !session) {
      setIsLiked(false);
      return;
    }
    try {
      const likedTracks = await musicApi.getLikedTracks(session.access_token);
      // Assuming likedTracks is an array of objects with spotify_id
      const isFound = likedTracks.some((t: any) => t.spotify_id === currentTrack.id);
      setIsLiked(isFound);
    } catch (error) {
      console.error('Error checking liked status:', error);
    }
  };

  const toggleLike = async () => {
    if (!session || !currentTrack) return; // Or show login modal?

    try {
      if (isLiked) {
        await musicApi.unlikeTrack(session.access_token, currentTrack.id);
        setIsLiked(false);
      } else {
        await musicApi.likeTrack(session.access_token, currentTrack);
        setIsLiked(true);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  useEffect(() => {
    if (audioRef.current && currentTrack) {
      audioRef.current.load(); // Asegurarnos de recargar la fuente
      if (isPlaying && currentTrack.preview_url) {
        audioRef.current.play().catch((e: Error) => {
          console.error("Playback failed", e);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  if (!currentTrack) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 glass-panel-prowler border-t border-purple-500/40 z-50 shadow-[0_-10px_40px_rgba(168,85,247,0.15)]">
      <audio
        ref={audioRef}
        src={currentTrack.preview_url || ''}
        onEnded={() => togglePlay()}
      />

      {/* Mobile Layout */}
      <div className="md:hidden px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="relative">
              <img
                src={currentTrack.album.images[0]?.url}
                className="w-12 h-12 rounded flex-shrink-0 object-cover border border-purple-500/30"
                alt={currentTrack.name}
              />
              <div className="absolute inset-0 bg-purple-500/10 mix-blend-overlay" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-white text-sm truncate font-black uppercase tracking-tight glow-text-prowler">{currentTrack.name}</span>
              <span className="text-zinc-500 text-xs truncate font-bold">
                {currentTrack.artists.map((a: { name: string }) => a.name).join(', ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="icon"
              onClick={togglePlay}
              className="bg-purple-600 hover:bg-purple-500 text-white h-12 w-12 rounded transition-prowler glow-prowler active:scale-90 border border-white/20"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:block px-8 py-5">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-12">
          {/* Now Playing */}
          <div className="flex items-center gap-5 min-w-[320px]">
            <div className="relative group">
              <div className="absolute -inset-1 bg-purple-600 rounded-lg blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
              <img
                src={currentTrack.album.images[0]?.url}
                className="relative w-16 h-16 rounded flex-shrink-0 object-cover transition-prowler group-hover:scale-110 border border-purple-500/50"
                alt={currentTrack.name}
              />
            </div>
            <div className="flex flex-col">
              <span className="text-white font-black uppercase tracking-tighter hover:text-purple-400 cursor-pointer transition-colors glow-text-prowler text-lg">{currentTrack.name}</span>
              <span className="text-zinc-500 text-xs font-bold hover:text-white cursor-pointer transition-colors tracking-wide">
                {currentTrack.artists.map((a: { name: string }) => a.name).join(', ')}
              </span>
              {!currentTrack.preview_url && (
                <span className="text-red-500 text-[9px] font-black mt-2 bg-red-950/40 px-2 py-0.5 border border-red-500/30 uppercase tracking-[0.2em]">
                  No Source
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={`ml-4 transition-prowler hover:scale-125 ${isLiked ? 'text-purple-500' : 'text-zinc-600 hover:text-purple-400'}`}
              onClick={toggleLike}
            >
              <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
            </Button>
          </div>

          {/* Player Controls */}
          <div className="flex flex-col items-center gap-4 flex-1 max-w-2xl">
            <div className="flex items-center gap-8">
              <Button variant="ghost" size="icon" className="text-zinc-600 hover:text-purple-400 transition-prowler">
                <Shuffle className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-zinc-600 hover:text-purple-400 transition-prowler">
                <SkipBack className="w-6 h-6" />
              </Button>
              <Button
                size="icon"
                onClick={togglePlay}
                className="bg-purple-600 hover:bg-purple-500 text-white w-14 h-14 rounded-full glow-prowler transition-prowler hover:scale-110 active:scale-95 border-2 border-white/10"
              >
                {isPlaying ? <Pause className="w-7 h-7 fill-white" /> : <Play className="w-7 h-7 fill-white ml-1" />}
              </Button>
              <Button variant="ghost" size="icon" className="text-zinc-600 hover:text-purple-400 transition-prowler">
                <SkipForward className="w-6 h-6" />
              </Button>
              <Button variant="ghost" size="icon" className="text-zinc-600 hover:text-purple-400 transition-prowler">
                <Repeat className="w-5 h-5" />
              </Button>
            </div>
            <div className="w-full flex items-center gap-4">
              <span className="text-[10px] text-zinc-600 font-black tracking-widest">0:00</span>
              <div className="flex-1 relative group py-2">
                <Slider defaultValue={[0]} max={100} step={1} className="relative z-10" />
                <div className="absolute inset-y-0 left-0 w-full bg-purple-500/5 blur-md pointer-events-none" />
              </div>
              <span className="text-[10px] text-zinc-600 font-black tracking-widest">0:29</span>
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-4 min-w-[200px] justify-end">
            <Volume2 className="w-5 h-5 text-zinc-600 transition-colors hover:text-purple-400" />
            <Slider
              value={[volume * 100]}
              onValueChange={(vals: number[]) => setVolume(vals[0] / 100)}
              max={100}
              step={1}
              className="w-32"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
