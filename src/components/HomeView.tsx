import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { musicApi } from '../api/client';
import { useMusic } from '../store/musicStore';
import { Loader2, Play } from 'lucide-react';
import { Button } from './ui/button';
import { LoginModal } from './auth/LoginModal';

export function HomeView() {
  const { user, preferences, session } = useAuth();
  const { setCurrentTrack, setIsPlaying } = useMusic();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [recentTracks, setRecentTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadContent();
  }, [user, preferences, session]);

  const loadContent = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Load recommendations based on genres if preferences exist
      if (preferences?.favorite_genres?.length > 0) {
        const recs = await musicApi.getRecommendations(preferences.favorite_genres);
        setRecommendations(recs.tracks || []);
      }

      // 2. Load recent tracks (favorites for now as proxy for history) if logged in
      if (session) {
        const liked = await musicApi.getLikedTracks(session.access_token);
        // Take first 6 as "recent"
        setRecentTracks(liked.slice(0, 6));
      }
    } catch (error) {
      console.error('Error loading home content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = (track: any) => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const TrackCard = ({ track }: { track: any }) => (
    <div
      className="group relative flex flex-col gap-2 min-w-[140px] max-w-[180px] p-3 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
      onClick={() => handlePlay(track)}
    >
      <div className="relative aspect-square w-full rounded-md overflow-hidden bg-neutral-800 shadow-xl">
        <img
          src={track.album?.images?.[0]?.url || track.image_url}
          alt={track.name}
          className="object-cover w-full h-full"
        />
        <Button
          size="icon"
          className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 shadow-xl bg-green-500 hover:bg-green-400 text-black rounded-full h-10 w-10 flex items-center justify-center"
        >
          <Play fill="currentColor" className="mr-0.5 h-5 w-5" />
        </Button>
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-semibold text-white truncate w-full" title={track.name}>
          {track.name}
        </h3>
        <p className="text-sm text-neutral-400 truncate w-full">
          {track.artists?.[0]?.name || track.artist}
        </p>
      </div>
    </div>
  );

  return (
    <div className="px-6 py-8 pb-32 space-y-12">
      {/* Welcome Section */}
      <section>
        <h1 className="text-3xl font-bold text-white mb-2">
          {user ? `Hola, ${user.email?.split('@')[0]}` : 'Bienvenido a MusicApp'}
        </h1>
        <p className="text-muted-foreground">
          {user ? 'Escucha lo que hemos seleccionado para ti.' : 'Descubre nueva música y crea tu colección.'}
        </p>
      </section>

      {/* Personalized Content */}
      {user ? (
        <>
          {/* Recommendations */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">Recomendado para ti</h2>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>
            ) : recommendations.length > 0 ? (
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {recommendations.map(track => <TrackCard key={track.id} track={track} />)}
              </div>
            ) : (
              <div className="text-muted-foreground bg-white/5 p-8 rounded-lg text-center">
                <p className="mb-4">Completa tu perfil para recibir recomendaciones mejores.</p>
              </div>
            )}
          </section>

          {/* Recently Liked / Played */}
          {recentTracks.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">Tus Favoritos Recientes</h2>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {recentTracks.map(track => <TrackCard key={track.id || track.spotify_id} track={track} />)}
              </div>
            </section>
          )}

        </>
      ) : (
        /* Guest View */
        <section className="bg-gradient-to-r from-purple-900/50 to-black p-8 rounded-xl border border-white/10 text-center space-y-6">
          <h2 className="text-2xl font-bold text-white">Únete para la experiencia completa</h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Guarda tus canciones favoritas, crea playlists personalizadas y recibe recomendaciones basadas en tus gustos musicales.
          </p>
          <div className="flex justify-center">
            <LoginModal>
              <Button size="lg" className="bg-white text-black hover:bg-gray-200 font-bold px-8 rounded-full">
                Regístrate Gratis
              </Button>
            </LoginModal>
          </div>
        </section>
      )}
    </div>
  );
}
