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
    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-lg border-t border-primary/30 z-50">
      <audio
        ref={audioRef}
        src={currentTrack.preview_url || ''}
        onEnded={() => togglePlay()}
      />

      {/* Mobile Layout */}
      <div className="md:hidden px-3 py-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <img
              src={currentTrack.album.images[0]?.url}
              className="w-12 h-12 rounded flex-shrink-0 object-cover"
              alt={currentTrack.name}
            />
            <div className="flex flex-col min-w-0">
              <span className="text-white text-sm truncate font-medium">{currentTrack.name}</span>
              <span className="text-muted-foreground text-xs truncate">
                {currentTrack.artists.map((a: { name: string }) => a.name).join(', ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="icon"
              onClick={togglePlay}
              className="bg-primary hover:bg-primary/90 text-white h-10 w-10 rounded-full"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:block px-4 py-3">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4">
          {/* Now Playing */}
          <div className="flex items-center gap-3 min-w-[250px]">
            <img
              src={currentTrack.album.images[0]?.url}
              className="w-14 h-14 rounded-md flex-shrink-0 object-cover"
              alt={currentTrack.name}
            />
            <div className="flex flex-col">
              <span className="text-white font-medium">{currentTrack.name}</span>
              <span className="text-muted-foreground text-sm">
                {currentTrack.artists.map((a: { name: string }) => a.name).join(', ')}
              </span>
              {!currentTrack.preview_url && (
                <span className="text-red-400 text-[10px] font-bold mt-1 bg-red-400/10 px-1 inline-block w-fit rounded">
                  SIN PREVIA DISPONIBLE
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={`ml-2 hover:text-primary ${isLiked ? 'text-primary' : 'text-muted-foreground'}`}
              onClick={toggleLike}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </Button>
          </div>

          {/* Player Controls */}
          <div className="flex flex-col items-center gap-2 flex-1 max-w-2xl">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                <Shuffle className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                <SkipBack className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                onClick={togglePlay}
                className="bg-primary hover:bg-primary/90 text-white w-10 h-10 rounded-full"
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                <SkipForward className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                <Repeat className="w-4 h-4" />
              </Button>
            </div>
            <div className="w-full max-w-md">
              <Slider defaultValue={[0]} max={100} step={1} className="flex-1" />
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2 min-w-[150px] justify-end">
            <Volume2 className="w-5 h-5 text-muted-foreground" />
            <Slider
              value={[volume * 100]}
              onValueChange={(vals) => setVolume(vals[0] / 100)}
              max={100}
              step={1}
              className="w-24"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
