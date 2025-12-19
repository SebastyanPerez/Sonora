import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { GenreCard } from './GenreCard';
import { Loader2 } from 'lucide-react';

const GENRES = [
    { id: 'pop', name: 'Pop', color: 'from-pink-500 to-purple-600' },
    { id: 'rock', name: 'Rock', color: 'from-red-500 to-orange-600' },
    { id: 'hip-hop', name: 'Hip Hop', color: 'from-purple-500 to-indigo-600' },
    { id: 'electronic', name: 'Electrónica', color: 'from-blue-500 to-cyan-600' },
    { id: 'jazz', name: 'Jazz', color: 'from-amber-500 to-yellow-600' },
    { id: 'classical', name: 'Clásica', color: 'from-slate-500 to-gray-600' },
    { id: 'reggaeton', name: 'Reggaeton', color: 'from-green-500 to-emerald-600' },
    { id: 'indie', name: 'Indie', color: 'from-violet-500 to-purple-600' },
    { id: 'r-n-b', name: 'R&B', color: 'from-rose-500 to-pink-600' },
    { id: 'country', name: 'Country', color: 'from-orange-500 to-amber-600' }
];

export function OnboardingModal() {
    const { user, preferences, updatePreferences } = useAuth();
    const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    // Show if user is logged in but hasn't completed onboarding
    const isOpen = !!user && !!preferences && !preferences.onboarding_completed;

    const toggleGenre = (genreId: string) => {
        setSelectedGenres(prev =>
            prev.includes(genreId)
                ? prev.filter(id => id !== genreId)
                : [...prev, genreId]
        );
    };

    const handleContinue = async () => {
        if (selectedGenres.length < 3) return;

        setLoading(true);
        try {
            await updatePreferences(selectedGenres);
        } catch (error) {
            console.error('Error updating preferences:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Dialog open={true}>
            <DialogContent className="sm:max-w-2xl bg-card border-primary/20 text-white [&>button]:hidden">
                <DialogHeader>
                    <DialogTitle className="text-center text-3xl font-bold mb-2">
                        ¡Hola! 👋
                    </DialogTitle>
                    <p className="text-center text-muted-foreground mb-6">
                        Elige al menos 3 géneros de música que te gusten para personalizar tu experiencia.
                    </p>
                </DialogHeader>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[50vh] overflow-y-auto p-2">
                    {GENRES.map(genre => (
                        <GenreCard
                            key={genre.id}
                            {...genre}
                            selected={selectedGenres.includes(genre.name)} // Saving names compatible with Spotify query
                            onClick={() => toggleGenre(genre.name)}
                        />
                    ))}
                </div>

                <div className="flex justify-end pt-6 gap-4">
                    <div className="flex-1 flex items-center text-sm text-muted-foreground">
                        {selectedGenres.length >= 3 ? (
                            <span className="text-green-400">¡Listo para continuar!</span>
                        ) : (
                            <span>Selecciona {3 - selectedGenres.length} más</span>
                        )}
                    </div>
                    <Button
                        onClick={handleContinue}
                        disabled={selectedGenres.length < 3 || loading}
                        className="bg-primary hover:bg-primary/90 min-w-[120px]"
                    >
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Continuar
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
