import { Play, SkipBack, SkipForward, Volume2, Heart, Repeat, Shuffle } from 'lucide-react';
import { Slider } from './ui/slider';
import { Button } from './ui/button';

export function MusicPlayer() {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-lg border-t border-primary/30">
      {/* Mobile Layout */}
      <div className="md:hidden px-3 py-2">
        {/* Progress Bar */}
        <div className="mb-2">
          <Slider defaultValue={[35]} max={100} step={1} className="w-full" />
        </div>
        
        {/* Now Playing & Controls */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded flex-shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="text-white text-sm truncate">Midnight Dreams</span>
              <span className="text-muted-foreground text-xs truncate">Luna Eclipse</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white h-8 w-8">
              <Heart className="w-4 h-4" />
            </Button>
            <Button size="icon" className="bg-primary hover:bg-primary/90 text-white h-10 w-10 rounded-full">
              <Play className="w-4 h-4 fill-white ml-0.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:block px-4 py-3">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4">
          {/* Now Playing */}
          <div className="flex items-center gap-3 min-w-[250px]">
            <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-md flex-shrink-0" />
            <div className="flex flex-col">
              <span className="text-white">Midnight Dreams</span>
              <span className="text-muted-foreground">Luna Eclipse</span>
            </div>
            <Button variant="ghost" size="icon" className="ml-2">
              <Heart className="w-5 h-5" />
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
              <Button size="icon" className="bg-primary hover:bg-primary/90 text-white w-10 h-10 rounded-full">
                <Play className="w-5 h-5 fill-white" />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                <SkipForward className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                <Repeat className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="text-muted-foreground text-xs">2:34</span>
              <Slider defaultValue={[35]} max={100} step={1} className="flex-1" />
              <span className="text-muted-foreground text-xs">4:12</span>
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2 min-w-[150px] justify-end">
            <Volume2 className="w-5 h-5 text-muted-foreground" />
            <Slider defaultValue={[70]} max={100} step={1} className="w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}
