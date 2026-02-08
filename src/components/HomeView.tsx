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
      if (preferences?.favorite_genres && preferences.favorite_genres.length > 0) {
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
      className="group relative flex flex-col gap-3 min-w-[160px] max-w-[200px] p-4 rounded-xl glass-panel-prowler hover:bg-purple-900/20 transition-prowler cursor-pointer border border-transparent hover:border-purple-500/50"
      onClick={() => handlePlay(track)}
    >
      <div className="relative aspect-square w-full rounded-lg overflow-hidden shadow-[0_0_15px_rgba(0,0,0,0.5)] group-hover:shadow-[0_0_25px_rgba(168,85,247,0.3)] transition-prowler">
        <img
          src={track.album?.images?.[0]?.url || track.image_url}
          alt={track.name}
          className="object-cover w-full h-full transform group-hover:scale-110 transition-transform duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-purple-900/10 group-hover:bg-transparent transition-colors" />
        <Button
          size="icon"
          className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 shadow-[0_0_20px_rgba(168,85,247,0.6)] bg-purple-600 hover:bg-purple-500 text-white rounded-full h-12 w-12 flex items-center justify-center border border-white/20 z-10"
        >
          <Play fill="currentColor" className="ml-1 h-6 w-6" />
        </Button>
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-bold text-white truncate w-full group-hover:text-purple-400 transition-colors uppercase tracking-tight text-sm" title={track.name}>
          {track.name}
        </h3>
        <p className="text-xs text-zinc-500 truncate w-full font-semibold uppercase tracking-wider group-hover:text-zinc-300 transition-colors">
          {track.artists?.[0]?.name || track.artist}
        </p>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-8 py-10 pb-40 space-y-16 relative">
      {/* Background Aura for Home */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-purple-900/20 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-800/10 blur-[150px] rounded-full mix-blend-screen" />
      </div>

      {/* Welcome Section */}
      <section className="relative">
        <div className="absolute -left-4 top-0 w-1 h-full bg-purple-600 box-shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
        <h1 className="text-5xl font-black text-white mb-2 tracking-tighter uppercase italic glow-text-prowler">
          {user ? `Welcome back, ${user.email?.split('@')[0]}` : 'MusicApp Prowler'}
        </h1>
        <p className="text-zinc-400 font-bold uppercase tracking-widest text-sm">
          {user ? 'System Online // Ready for input' : 'Initialize System // Create your legacy'}
        </p>
      </section>

      {/* Personalized Content */}
      {user ? (
        <>
          {/* Recommendations */}
          <section>
            <div className="flex items-center justify-between mb-8 border-b border-purple-500/30 pb-4">
              <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                <span className="w-2 h-2 bg-purple-500 rotate-45 animate-pulse" />
                Recommended
              </h2>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="animate-spin text-purple-500 w-10 h-10" />
              </div>
            ) : recommendations.length > 0 ? (
              <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide -mx-4 px-4">
                {recommendations.map(track => <TrackCard key={track.id} track={track} />)}
              </div>
            ) : (
              <div className="text-zinc-500 glass-panel-prowler p-12 rounded-xl text-center border border-purple-500/20">
                <p className="mb-4 font-bold uppercase tracking-wide">Insufficient Data // Complete Profile</p>
              </div>
            )}
          </section>

          {/* Recently Liked / Played */}
          {recentTracks.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-8 border-b border-purple-500/30 pb-4">
                <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                  <span className="w-2 h-2 bg-purple-500 rotate-45 animate-pulse" />
                  Recent Archives
                </h2>
              </div>
              <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide -mx-4 px-4">
                {recentTracks.map(track => <TrackCard key={track.id || track.spotify_id} track={track} />)}
              </div>
            </section>
          )}

        </>
      ) : (
        /* Guest View */
        <section className="glass-panel-prowler p-12 rounded-2xl border border-purple-500/30 text-center space-y-8 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-transparent opacity-50" />

          <div className="relative z-10 space-y-4">
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter italic glow-text-prowler">
              System Locked
            </h2>
            <p className="text-xl text-zinc-300 max-w-2xl mx-auto font-medium">
              Initialize authentication to access full archive and neural network recommendations.
            </p>
          </div>

          <div className="flex justify-center relative z-10">
            <LoginModal>
              <Button size="lg" className="bg-purple-600 hover:bg-purple-500 text-white font-black px-10 py-6 rounded-none skew-x-[-10deg] border border-purple-400 glow-prowler transition-prowler hover:scale-105 uppercase tracking-widest text-lg">
                <span className="skew-x-[10deg]">Initialize</span>
              </Button>
            </LoginModal>
          </div>
        </section>
      )}
    </div>
  );
}
