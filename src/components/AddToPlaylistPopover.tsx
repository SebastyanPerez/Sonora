import { ListPlus, Loader2, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { Track, useMusic } from '../store/musicStore';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

interface AddToPlaylistPopoverProps {
  track: Track;
  className?: string;
}

export function AddToPlaylistPopover({
  track,
  className = '',
}: AddToPlaylistPopoverProps) {
  const { session } = useAuth();
  const { playlists, addTrackToUserPlaylist, createUserPlaylist } = useMusic();
  const [open, setOpen] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [quickName, setQuickName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleTriggerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!session) {
      e.preventDefault();
      toast.info('Inicia sesión para guardar canciones en playlists.');
    }
  };

  const handleSelectPlaylist = async (playlistId: string) => {
    setAddingId(playlistId);
    const ok = await addTrackToUserPlaylist(playlistId, track);
    setAddingId(null);
    if (ok) {
      setOpen(false);
    }
  };

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    setCreating(true);
    const created = await createUserPlaylist(quickName.trim());
    if (created) {
      await addTrackToUserPlaylist(created.id, track);
      setQuickName('');
      setOpen(false);
    }
    setCreating(false);
  };

  if (!session) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Añadir ${track.name} a una playlist`}
        title="Añadir a playlist"
        onClick={handleTriggerClick}
        className={`size-9 text-muted-foreground ${className}`}
      >
        <ListPlus className="size-4" />
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Añadir ${track.name} a una playlist`}
          title="Añadir a playlist"
          onClick={(e) => e.stopPropagation()}
          className={`size-9 text-muted-foreground ${className}`}
        >
          <ListPlus className="size-4" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-64 p-2 space-y-2"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="px-2 pt-1 text-xs font-semibold text-muted-foreground">
          Añadir a playlist
        </p>

        {playlists.length > 0 ? (
          <div className="max-h-44 overflow-y-auto space-y-0.5 scrollbar-thin">
            {playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                disabled={addingId === pl.id}
                onClick={() => handleSelectPlaylist(pl.id)}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm text-left text-foreground pressable cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent disabled:opacity-50"
              >
                <span className="truncate">{pl.name}</span>
                {addingId === pl.id ? (
                  <Loader2 className="size-3.5 animate-spin shrink-0 text-primary" />
                ) : (
                  <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                    {pl.track_count ?? 0}
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <p className="px-2 py-1 text-xs text-muted-foreground">
            Crea tu primera playlist abajo para guardar esta canción.
          </p>
        )}

        <form
          onSubmit={handleQuickCreate}
          className="pt-1.5 border-t border-border flex items-center gap-1.5"
        >
          <Input
            value={quickName}
            onChange={(e) => setQuickName(e.target.value)}
            placeholder="Nueva playlist..."
            aria-label="Nombre de nueva playlist"
            className="h-8 text-xs"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Crear y añadir"
            disabled={creating || !quickName.trim()}
            className="size-8 shrink-0"
          >
            {creating ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Plus className="size-3.5" />
            )}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
