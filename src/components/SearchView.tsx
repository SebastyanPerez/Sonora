import { Search, Play, Loader2, Heart } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useState, useCallback, useEffect } from 'react';
import { musicApi } from '../api/client';
import { useMusic } from '../store/musicStore';
import { useAuth } from '../contexts/AuthContext';

export function SearchView() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const { setCurrentTrack, setIsPlaying } = useMusic();
  const { session } = useAuth();

  useEffect(() => {
    if (session) {
      musicApi.getLikedTracks(session.access_token).then(tracks => {
        setLikedIds(new Set(tracks.map((t: any) => t.spotify_id)));
      }).catch(console.error);
    } else {
      setLikedIds(new Set());
    }
  }, [session]);

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      const data = await musicApi.search(query);
      setResults(data.tracks?.items || []);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const handlePlay = (track: any) => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const toggleLike = async (e: React.MouseEvent, track: any) => {
    e.stopPropagation();
    if (!session) return; // Open login modal?

    const id = track.id;
    const isLiked = likedIds.has(id);

    try {
      if (isLiked) {
        await musicApi.unlikeTrack(session.access_token, id);
        setLikedIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      } else {
        await musicApi.likeTrack(session.access_token, track);
        setLikedIds(prev => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const genres = [
    { name: 'Pop', color: 'from-pink-500 to-purple-600' },
    { name: 'Rock', color: 'from-red-500 to-orange-600' },
    { name: 'Hip Hop', color: 'from-purple-500 to-indigo-600' },
    { name: 'Electrónica', color: 'from-blue-500 to-cyan-600' },
    { name: 'Jazz', color: 'from-amber-500 to-yellow-600' },
    { name: 'Clásica', color: 'from-slate-500 to-gray-600' },
    { name: 'Reggaeton', color: 'from-green-500 to-emerald-600' },
    { name: 'Indie', color: 'from-violet-500 to-purple-600' }
  ];

  return (
    <div className="px-4 md:px-8 pt-8 pb-32">
      <form onSubmit={handleSearch} className="mb-8 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="¿Qué quieres escuchar?"
            className="pl-10 bg-card border-primary/20 text-white placeholder:text-muted-foreground h-12"
          />
          {isLoading && <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary animate-spin" />}
        </div>
      </form>

      {results.length > 0 ? (
        <section className="mb-12">
          <h2 className="text-white mb-6">Resultados</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {results.map((track) => (
              <div
                key={track.id}
                className="group bg-card hover:bg-card/80 transition-all p-4 rounded-lg cursor-pointer"
                onClick={() => handlePlay(track)}
              >
                <div className="relative mb-4">
                  <img
                    src={track.album.images[0]?.url}
                    alt={track.name}
                    className="w-full aspect-square object-cover rounded-md"
                  />
                  <Button
                    size="icon"
                    className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary hover:bg-primary/90 shadow-lg rounded-full w-12 h-12"
                  >
                    <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                  </Button>
                </div>
                <div className="flex items-start justify-between">
                  <div className="min-w-0 pr-2">
                    <h3 className="text-white mb-1 truncate text-sm font-medium">{track.name}</h3>
                    <p className="text-muted-foreground text-xs truncate">
                      {track.artists.map((a: any) => a.name).join(', ')}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className={`h-8 w-8 ${likedIds.has(track.id) ? 'text-primary' : 'text-muted-foreground hover:text-white'}`}
                    onClick={(e: React.MouseEvent) => toggleLike(e, track)}
                  >
                    <Heart className={`w-5 h-5 ${likedIds.has(track.id) ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : !isLoading && query && (
        <p className="text-muted-foreground mb-12">No se encontraron resultados para "{query}"</p>
      )}

      <section>
        <h2 className="text-white mb-6">Explorar géneros</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {genres.map((genre, index) => (
            <div
              key={index}
              className={`relative h-40 rounded-lg bg-gradient-to-br ${genre.color} overflow-hidden cursor-pointer hover:scale-105 transition-transform`}
            >
              <div className="absolute inset-0 p-4 flex items-start">
                <h3 className="text-white font-bold">{genre.name}</h3>
              </div>
              <div className="absolute bottom-0 right-0 transform translate-x-4 translate-y-4 rotate-12 opacity-50">
                <div className="w-24 h-24 bg-black/20 rounded-lg shadow-xl"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
