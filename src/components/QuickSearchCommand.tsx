import {
  Disc3,
  Heart,
  Home,
  Library,
  Loader2,
  Pause,
  Play,
  Search,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { musicApi } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import {
  getCanonicalTrackId,
  Track,
  usePlayerStore,
} from '../store/playerStore';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './ui/command';

interface QuickSearchCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (view: string) => void;
}

export function QuickSearchCommand({
  open,
  onOpenChange,
  onNavigate,
}: QuickSearchCommandProps) {
  const { user } = useAuth();
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isMuted = usePlayerStore((s) => s.isMuted);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const toggleMute = usePlayerStore((s) => s.toggleMute);

  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setTracks([]);
      setLoading(false);
    }
  }, [open]);

  useEffect(() => {
    const clean = query.trim();
    if (!open || clean.length < 2) {
      setTracks([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const res = await musicApi.search(clean, controller.signal);
        setTracks((res.tracks?.items || []).slice(0, 6));
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setTracks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const runAndClose = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Búsqueda rápida"
      description="Busca canciones al instante o salta a cualquier sección"
    >
      <div className="relative">
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="Escribe una canción, artista o comando..."
        />
        {loading && (
          <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-primary animate-spin" />
        )}
      </div>

      <CommandList className="scrollbar-thin">
        <CommandEmpty>
          {loading
            ? 'Buscando canciones...'
            : 'Sin coincidencias. Prueba con otro término.'}
        </CommandEmpty>

        {tracks.length > 0 && (
          <CommandGroup heading="Canciones (reproducir ahora)">
            {tracks.map((track) => {
              const id = getCanonicalTrackId(track);
              const cover = track.album?.images?.[0]?.url || '';
              const artist =
                track.artists?.map((a) => a.name).join(', ') || 'Artista';
              const isCurrent =
                !!currentTrack && getCanonicalTrackId(currentTrack) === id;

              return (
                <CommandItem
                  key={id}
                  value={`${track.name} ${artist} ${id}`}
                  onSelect={() =>
                    runAndClose(() => {
                      if (isCurrent) {
                        togglePlay();
                      } else {
                        playTrack(track, tracks);
                      }
                    })
                  }
                  className="cursor-pointer gap-3"
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt=""
                      className="size-8 rounded object-cover shrink-0"
                    />
                  ) : (
                    <Disc3 className="size-4 text-muted-foreground" />
                  )}
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-medium truncate">
                      {track.name}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      {artist}
                    </span>
                  </div>
                  <Play className="size-3.5 text-primary shrink-0" />
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        <CommandSeparator />

        <CommandGroup heading="Navegación">
          <CommandItem
            value="ir a inicio home descubrir"
            onSelect={() => runAndClose(() => onNavigate('home'))}
            className="cursor-pointer"
          >
            <Home className="size-4" />
            <span>Ir a Inicio</span>
          </CommandItem>
          <CommandItem
            value="ir a buscar catalogo generos"
            onSelect={() => runAndClose(() => onNavigate('search'))}
            className="cursor-pointer"
          >
            <Search className="size-4" />
            <span>Abrir Buscador completo</span>
          </CommandItem>
          <CommandItem
            value="ir a biblioteca playlists"
            onSelect={() => runAndClose(() => onNavigate('library'))}
            className="cursor-pointer"
          >
            <Library className="size-4" />
            <span>Ir a Tu biblioteca</span>
          </CommandItem>
          <CommandItem
            value="ir a favoritos tus me gusta"
            onSelect={() => runAndClose(() => onNavigate('playlist:favorites'))}
            className="cursor-pointer"
          >
            <Heart className="size-4" />
            <span>Ver Tus me gusta</span>
          </CommandItem>
          {user && (
            <CommandItem
              value="preferencias ajustes tema modo claro generos"
              onSelect={() => runAndClose(() => onNavigate('preferences'))}
              className="cursor-pointer"
            >
              <Settings className="size-4" />
              <span>Preferencias y géneros</span>
            </CommandItem>
          )}
        </CommandGroup>

        {currentTrack && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Reproductor">
              <CommandItem
                value="reproducir pausar cancion actual"
                onSelect={() => runAndClose(() => togglePlay())}
                className="cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="size-4" />
                ) : (
                  <Play className="size-4" />
                )}
                <span>{isPlaying ? 'Pausar reproducción' : 'Reanudar reproducción'}</span>
                <CommandShortcut>Espacio</CommandShortcut>
              </CommandItem>
              <CommandItem
                value="silenciar activar sonido volumen mute"
                onSelect={() => runAndClose(() => toggleMute())}
                className="cursor-pointer"
              >
                {isMuted ? (
                  <Volume2 className="size-4" />
                ) : (
                  <VolumeX className="size-4" />
                )}
                <span>{isMuted ? 'Activar sonido' : 'Silenciar audio'}</span>
                <CommandShortcut>M</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
