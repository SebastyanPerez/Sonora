import { Music, ListMusic, User, Clock, Loader2, Plus, Heart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { musicApi } from '../api/client';
import { useMusic } from '../store/musicStore';
import { useAuth } from '../contexts/AuthContext';

export function LibraryView() {
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [likedTracks, setLikedTracks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isPlaying, setIsPlaying, setCurrentTrack } = useMusic();
  const { session } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [playlistsData, likedData] = await Promise.all([
          musicApi.getPlaylists(session?.access_token),
          session ? musicApi.getLikedTracks(session.access_token) : Promise.resolve([])
        ]);
        setPlaylists(playlistsData);
        setLikedTracks(likedData);
      } catch (error) {
        console.error('Failed to fetch library:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [session]);

  const handlePlay = (track: any) => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const albums = [
    {
      title: 'Nocturnal',
      artist: 'Luna Eclipse',
      year: '2024',
      image: 'https://images.unsplash.com/photo-1644855640845-ab57a047320e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGFsYnVtJTIwY292ZXJ8ZW58MXx8fHwxNzYyMjM0MzcwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Voltage',
      artist: 'Nova Sound',
      year: '2023',
      image: 'https://images.unsplash.com/photo-1653383454515-0b42b711ed7c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHx2aW55bCUyMHJlY29yZHMlMjBjb2xsZWN0aW9ufGVufDF8fHx8MTc2MjIyNDU3M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  const artists = [
    {
      name: 'Luna Eclipse',
      image: 'https://images.unsplash.com/photo-1612519537078-7c9836b5666c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaW5nZXIlMjBhcnRpc3QlMjBzdHVkaW98ZW58MXx8fHwxNzYyMjkzOTI3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  return (
    <div className="px-4 md:px-8 pt-8 pb-32">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-white">Tu Biblioteca</h1>
        <Button size="sm" className="bg-primary hover:bg-primary/90 text-white gap-2">
          <Plus className="w-4 h-4" /> Nueva Playlist
        </Button>
      </div>

      {!session && (
        <div className="mb-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-200">
          Inicia sesión para guardar tus playlists y canciones favoritas.
        </div>
      )}

      <Tabs defaultValue="playlists" className="w-full">
        <TabsList className="mb-8 bg-card border border-primary/20 w-full md:w-auto">
          <TabsTrigger value="playlists" className="data-[state=active]:bg-primary flex-1 md:flex-initial">
            <ListMusic className="w-4 h-4 md:mr-2" />
            <span className="hidden md:inline">Playlists</span>
          </TabsTrigger>
          <TabsTrigger value="favorites" className="data-[state=active]:bg-primary flex-1 md:flex-initial">
            <Heart className="w-4 h-4 md:mr-2" />
            <span className="hidden md:inline">Favoritos</span>
          </TabsTrigger>
          <TabsTrigger value="albums" className="data-[state=active]:bg-primary flex-1 md:flex-initial">
            <Music className="w-4 h-4 md:mr-2" />
            <span className="hidden md:inline">Álbumes</span>
          </TabsTrigger>
          <TabsTrigger value="artists" className="data-[state=active]:bg-primary flex-1 md:flex-initial">
            <User className="w-4 h-4 md:mr-2" />
            <span className="hidden md:inline">Artistas</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="playlists">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
              <p>Cargando tus playlists...</p>
            </div>
          ) : playlists.length > 0 ? (
            <div className="grid grid-cols-1 gap-2">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="group flex items-center gap-4 p-3 rounded-lg hover:bg-card transition-colors cursor-pointer"
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={playlist.image_url || 'https://via.placeholder.com/150'}
                      alt={playlist.name}
                      className="w-16 h-16 rounded-md object-cover"
                    />
                    <Button
                      size="icon"
                      className="absolute inset-0 m-auto opacity-0 group-hover:opacity-100 transition-opacity bg-primary hover:bg-primary/90 shadow-lg rounded-full w-10 h-10"
                    >
                      <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                    </Button>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white truncate font-medium">{playlist.name}</h3>
                    <p className="text-muted-foreground text-sm truncate">
                      {playlist.description || 'Sin descripción'}
                    </p>
                  </div>
                  <Clock className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-card/50 rounded-xl border border-dashed border-primary/20">
              <p className="text-muted-foreground">Aún no tienes playlists guardadas.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="favorites">
          {likedTracks.length > 0 ? (
            <div className="grid grid-cols-1 gap-2">
              {likedTracks.map((track) => (
                <div
                  key={track.id}
                  className="group flex items-center gap-4 p-3 rounded-lg hover:bg-card transition-colors cursor-pointer"
                  onClick={() => handlePlay(track)}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={track.image_url || track.album?.images?.[0]?.url}
                      alt={track.name}
                      className="w-16 h-16 rounded-md object-cover"
                    />
                    <Button
                      size="icon"
                      className="absolute inset-0 m-auto opacity-0 group-hover:opacity-100 transition-opacity bg-primary hover:bg-primary/90 shadow-lg rounded-full w-10 h-10"
                    >
                      <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                    </Button>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white truncate font-medium">{track.name}</h3>
                    <p className="text-muted-foreground text-sm truncate">
                      {track.artist || track.artists?.[0]?.name}
                    </p>
                  </div>
                  <Clock className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-card/50 rounded-xl border border-dashed border-primary/20">
              <p className="text-muted-foreground">No tienes canciones favoritas aún.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="albums">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {albums.map((album, index) => (
              <div
                key={index}
                className="group bg-card hover:bg-card/80 transition-all p-4 rounded-lg cursor-pointer"
              >
                <div className="relative mb-4">
                  <img
                    src={album.image}
                    alt={album.title}
                    className="w-full aspect-square object-cover rounded-md"
                  />
                  <Button
                    size="icon"
                    className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary hover:bg-primary/90 shadow-lg rounded-full w-12 h-12"
                  >
                    <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                  </Button>
                </div>
                <h3 className="text-white mb-1 truncate text-sm font-medium">{album.title}</h3>
                <p className="text-muted-foreground text-xs truncate">
                  {album.artist} • {album.year}
                </p>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="artists">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {artists.map((artist, index) => (
              <div
                key={index}
                className="group bg-card hover:bg-card/80 transition-all p-4 rounded-lg cursor-pointer"
              >
                <div className="relative mb-4">
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="w-full aspect-square object-cover rounded-full"
                  />
                  <Button
                    size="icon"
                    className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary hover:bg-primary/90 shadow-lg rounded-full w-12 h-12"
                  >
                    <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                  </Button>
                </div>
                <h3 className="text-white text-center truncate text-sm font-medium">{artist.name}</h3>
                <p className="text-muted-foreground text-xs text-center">Artista</p>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
