import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner@2.0.3';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { GenreCard } from './GenreCard';

const GENRES = [
  { id: 'pop', name: 'Pop', accentClass: 'bg-rose-500' },
  { id: 'rock', name: 'Rock', accentClass: 'bg-red-500' },
  { id: 'hip-hop', name: 'Hip Hop', accentClass: 'bg-amber-500' },
  { id: 'electronic', name: 'Electrónica', accentClass: 'bg-teal-500' },
  { id: 'jazz', name: 'Jazz', accentClass: 'bg-orange-500' },
  { id: 'classical', name: 'Clásica', accentClass: 'bg-slate-400' },
  { id: 'reggaeton', name: 'Reggaeton', accentClass: 'bg-emerald-500' },
  { id: 'indie', name: 'Indie', accentClass: 'bg-fuchsia-500' },
  { id: 'r-n-b', name: 'R&B', accentClass: 'bg-pink-500' },
  { id: 'latin', name: 'Latino', accentClass: 'bg-yellow-500' },
];

export function OnboardingModal() {
  const { user, preferences, updatePreferences } = useAuth();
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const isOpen = !!user && !!preferences && !preferences.onboarding_completed;

  const toggleGenre = (genreName: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genreName)
        ? prev.filter((id) => id !== genreName)
        : [...prev, genreName]
    );
  };

  const handleSave = async (genresToSave: string[]) => {
    setLoading(true);
    try {
      await updatePreferences(genresToSave);
    } catch (err: any) {
      toast.error(err?.message || 'No se pudieron guardar tus géneros.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const remaining = Math.max(0, 3 - selectedGenres.length);

  return (
    <Dialog
      open={true}
      onOpenChange={(open) => {
        if (!open && !loading) {
          handleSave(['Pop', 'Rock', 'Electrónica']);
        }
      }}
    >
      <DialogContent className="sm:max-w-xl bg-card border-border text-card-foreground">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">
            Personaliza tu música
          </DialogTitle>
          <DialogDescription>
            Selecciona al menos 3 géneros para ajustar tus recomendaciones iniciales.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[52vh] overflow-y-auto py-2 pr-1 scrollbar-thin">
          {GENRES.map((genre) => (
            <GenreCard
              key={genre.id}
              id={genre.id}
              name={genre.name}
              accentClass={genre.accentClass}
              selected={selectedGenres.includes(genre.name)}
              onClick={() => toggleGenre(genre.name)}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
          <span className="text-sm text-muted-foreground tabular-nums">
            {remaining === 0
              ? `${selectedGenres.length} géneros seleccionados`
              : `Elige ${remaining} más para continuar`}
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={loading}
              onClick={() => handleSave(['Pop', 'Rock', 'Electrónica'])}
            >
              Omitir por ahora
            </Button>
            <Button
              onClick={() => handleSave(selectedGenres)}
              disabled={selectedGenres.length < 3 || loading}
              className="min-w-[130px]"
            >
              {loading && <Loader2 className="size-4 animate-spin" />}
              Guardar gustos
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
