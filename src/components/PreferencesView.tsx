import { Disc3, Loader2, LogOut, Moon, Save, Sun } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { useLocalPreferences } from '../hooks/useLocalPreferences';
import { GenreCard } from './auth/GenreCard';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Switch } from './ui/switch';

const AVAILABLE_GENRES = [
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

export function PreferencesView() {
  const { preferences: uiPrefs, updatePreference } = useLocalPreferences();
  const {
    preferences: musicPrefs,
    updatePreferences: saveMusicGenres,
    signOut,
  } = useAuth();

  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    musicPrefs?.favorite_genres || []
  );
  const [savingGenres, setSavingGenres] = useState(false);

  const lightModeId = useId();
  const reducedMotionId = useId();

  useEffect(() => {
    if (musicPrefs?.favorite_genres) {
      setSelectedGenres(musicPrefs.favorite_genres);
    }
  }, [musicPrefs?.favorite_genres]);

  const toggleGenre = (name: string) => {
    setSelectedGenres((prev) =>
      prev.includes(name) ? prev.filter((g) => g !== name) : [...prev, name]
    );
  };

  const currentSaved = (musicPrefs?.favorite_genres || []).slice().sort().join(',');
  const currentDraft = selectedGenres.slice().sort().join(',');
  const genresChanged = currentSaved !== currentDraft;

  const handleSaveGenres = async () => {
    if (selectedGenres.length === 0) {
      toast.error('Selecciona al menos un género musical.');
      return;
    }
    setSavingGenres(true);
    try {
      await saveMusicGenres(selectedGenres);
      toast.success('Tus géneros favoritos se actualizaron.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudieron guardar tus géneros.');
    } finally {
      setSavingGenres(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success('Has cerrado sesión.');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Preferencias
        </h1>
        <p className="text-sm text-muted-foreground">
          Personaliza tus recomendaciones musicales, apariencia y accesibilidad.
        </p>
      </div>

      {/* Editor real de géneros musicales (reemplaza switches placebo) */}
      <section className="card-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <Disc3 className="size-5 text-primary" />
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Géneros favoritos
              </h2>
              <p className="text-xs text-muted-foreground">
                Alimentan las recomendaciones de tu pantalla de inicio.
              </p>
            </div>
          </div>

          <Button
            size="sm"
            disabled={!genresChanged || selectedGenres.length === 0 || savingGenres}
            onClick={handleSaveGenres}
          >
            {savingGenres ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Guardar géneros
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {AVAILABLE_GENRES.map((genre) => (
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
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Apariencia y Accesibilidad */}
        <section className="card-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border">
            {uiPrefs.lightMode ? (
              <Sun className="size-5 text-primary" />
            ) : (
              <Moon className="size-5 text-primary" />
            )}
            <h2 className="font-display text-lg font-bold text-foreground">
              Apariencia y movimiento
            </h2>
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label
                  htmlFor={lightModeId}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  Modo claro
                </Label>
                <p className="text-xs text-muted-foreground">
                  Cambia la interfaz al esquema claro de alto contraste.
                </p>
              </div>
              <Switch
                id={lightModeId}
                checked={uiPrefs.lightMode}
                onCheckedChange={(v: boolean) => updatePreference('lightMode', v)}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label
                  htmlFor={reducedMotionId}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  Reducir movimiento
                </Label>
                <p className="text-xs text-muted-foreground">
                  Desactiva efectos cinemáticos y suprime traslaciones espaciales.
                </p>
              </div>
              <Switch
                id={reducedMotionId}
                checked={uiPrefs.reducedMotion}
                onCheckedChange={(v: boolean) =>
                  updatePreference('reducedMotion', v)
                }
              />
            </div>
          </div>
        </section>

        {/* Sesión */}
        <section className="card-surface p-6 flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">
              Cuenta y sesión
            </h2>
            <p className="text-xs text-muted-foreground">
              Cierra tu sesión en este dispositivo. Tus playlists y canciones favoritas permanecerán guardadas en tu cuenta.
            </p>
          </div>

          <Button
            variant="destructive"
            onClick={handleSignOut}
            className="w-full sm:w-auto self-start font-semibold"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </Button>
        </section>
      </div>
    </div>
  );
}
