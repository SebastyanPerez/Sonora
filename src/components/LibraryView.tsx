import { Music, ListMusic, User, Clock } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function LibraryView() {
  const playlists = [
    {
      title: 'Mis favoritas',
      tracks: 127,
      image: 'https://images.unsplash.com/photo-1567779013473-6cbdff716235?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGNvbmNlcnQlMjBwdXJwbGV8ZW58MXx8fHwxNzYyMjkzNzIzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      creator: 'Tu biblioteca'
    },
    {
      title: 'Electrónica',
      tracks: 89,
      image: 'https://images.unsplash.com/photo-1661018631645-8e5dbd6d8640?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaiUyMHBhcnR5JTIwbmlnaHR8ZW58MXx8fHwxNzYyMjkzNzIzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      creator: 'Tu biblioteca'
    },
    {
      title: 'Chill Vibes',
      tracks: 54,
      image: 'https://images.unsplash.com/photo-1624703307604-744ec383cbf4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljJTIwbXVzaWN8ZW58MXx8fHwxNzYyMjYyOTkxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      creator: 'Tu biblioteca'
    },
    {
      title: 'Workout Mix',
      tracks: 72,
      image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGZlc3RpdmFsfGVufDF8fHx8MTc2MjI2OTM2N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      creator: 'Tu biblioteca'
    },
    {
      title: 'Indie Rock',
      tracks: 63,
      image: 'https://images.unsplash.com/photo-1669459881627-06c2a4948e33?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGFydGlzdCUyMHBlcmZvcm1hbmNlfGVufDF8fHx8MTc2MjIzNDE4OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      creator: 'Tu biblioteca'
    }
  ];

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
      image: 'https://images.unsplash.com/photo-1653383454515-0b42b711ed7c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW55bCUyMHJlY29yZHMlMjBjb2xsZWN0aW9ufGVufDF8fHx8MTc2MjIyNDU3M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Galaxy',
      artist: 'Stellar Beats',
      year: '2024',
      image: 'https://images.unsplash.com/photo-1621976360623-004223992275?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaXAlMjBob3AlMjBhcnRpc3R8ZW58MXx8fHwxNzYyMjkzNzI0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  const artists = [
    {
      name: 'Luna Eclipse',
      image: 'https://images.unsplash.com/photo-1612519537078-7c9836b5666c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaW5nZXIlMjBhcnRpc3QlMjBzdHVkaW98ZW58MXx8fHwxNzYyMjkzOTI3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      name: 'Nova Sound',
      image: 'https://images.unsplash.com/photo-1669459881627-06c2a4948e33?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGFydGlzdCUyMHBlcmZvcm1hbmNlfGVufDF8fHx8MTc2MjIzNDE4OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      name: 'Stellar Beats',
      image: 'https://images.unsplash.com/photo-1567779013473-6cbdff716235?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGNvbmNlcnQlMjBwdXJwbGV8ZW58MXx8fHwxNzYyMjkzNzIzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  return (
    <div className="px-4 md:px-8 pt-8">
      <h1 className="text-white mb-8">Tu Biblioteca</h1>

      <Tabs defaultValue="playlists" className="w-full">
        <TabsList className="mb-8 bg-card border border-primary/20 w-full md:w-auto">
          <TabsTrigger value="playlists" className="data-[state=active]:bg-primary flex-1 md:flex-initial">
            <ListMusic className="w-4 h-4 md:mr-2" />
            <span className="hidden md:inline">Playlists</span>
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
          <div className="grid grid-cols-1 gap-2">
            {playlists.map((playlist, index) => (
              <div
                key={index}
                className="group flex items-center gap-4 p-3 rounded-lg hover:bg-card transition-colors cursor-pointer"
              >
                <div className="relative flex-shrink-0">
                  <ImageWithFallback
                    src={playlist.image}
                    alt={playlist.title}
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
                  <h3 className="text-white truncate">{playlist.title}</h3>
                  <p className="text-muted-foreground text-sm">
                    {playlist.creator} • {playlist.tracks} canciones
                  </p>
                </div>
                <Clock className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="albums">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {albums.map((album, index) => (
              <div
                key={index}
                className="group bg-card hover:bg-card/80 transition-all p-4 rounded-lg cursor-pointer"
              >
                <div className="relative mb-4">
                  <ImageWithFallback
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
                <h3 className="text-white mb-1 truncate">{album.title}</h3>
                <p className="text-muted-foreground text-sm truncate">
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
                  <ImageWithFallback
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
                <h3 className="text-white text-center truncate">{artist.name}</h3>
                <p className="text-muted-foreground text-sm text-center">Artista</p>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
