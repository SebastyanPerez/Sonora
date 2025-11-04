import { Play, MoreHorizontal, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function HomeView() {
  const featuredPlaylists = [
    {
      title: 'Noches de Ensueño',
      description: 'Música para relajarte',
      image: 'https://images.unsplash.com/photo-1567779013473-6cbdff716235?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGNvbmNlcnQlMjBwdXJwbGV8ZW58MXx8fHwxNzYyMjkzNzIzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Electrónica Nocturna',
      description: 'Los mejores beats',
      image: 'https://images.unsplash.com/photo-1661018631645-8e5dbd6d8640?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaiUyMHBhcnR5JTIwbmlnaHR8ZW58MXx8fHwxNzYyMjkzNzIzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'En Vivo',
      description: 'Conciertos increíbles',
      image: 'https://images.unsplash.com/photo-1669459881627-06c2a4948e33?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGFydGlzdCUyMHBlcmZvcm1hbmNlfGVufDF8fHx8MTc2MjIzNDE4OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Ritmos Electrónicos',
      description: 'Pura energía',
      image: 'https://images.unsplash.com/photo-1624703307604-744ec383cbf4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljJTIwbXVzaWN8ZW58MXx8fHwxNzYyMjYyOTkxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Festival Vibes',
      description: 'La mejor experiencia',
      image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGZlc3RpdmFsfGVufDF8fHx8MTc2MjI2OTM2N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Urban Flow',
      description: 'Hip hop & R&B',
      image: 'https://images.unsplash.com/photo-1621976360623-004223992275?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaXAlMjBob3AlMjBhcnRpc3R8ZW58MXx8fHwxNzYyMjkzNzI0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  const recentlyPlayed = [
    { title: 'Midnight Dreams', artist: 'Luna Eclipse', duration: '4:12', album: 'Nocturnal' },
    { title: 'Electric Soul', artist: 'Nova Sound', duration: '3:45', album: 'Voltage' },
    { title: 'Cosmic Dance', artist: 'Stellar Beats', duration: '5:20', album: 'Galaxy' },
    { title: 'Purple Haze', artist: 'Violet Echo', duration: '4:03', album: 'Colors' },
    { title: 'Night Rider', artist: 'Shadow Wave', duration: '3:58', album: 'After Dark' }
  ];

  return (
    <>
      {/* Hero Section */}
      <div className="h-64 md:h-80 bg-gradient-to-b from-primary/40 to-background px-4 md:px-8 pt-16 md:pt-20">
        <h1 className="text-white mb-2">Buenas noches</h1>
        <p className="text-muted-foreground">Tu música favorita te está esperando</p>
      </div>

      {/* Content */}
      <div className="px-4 md:px-8 -mt-24 md:-mt-32">
        {/* Featured Playlists */}
        <section className="mb-12">
          <h2 className="text-white mb-6">Destacadas para ti</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
            {featuredPlaylists.map((playlist, index) => (
              <div
                key={index}
                className="group bg-card hover:bg-card/80 transition-all p-4 rounded-lg cursor-pointer"
              >
                <div className="relative mb-4">
                  <ImageWithFallback
                    src={playlist.image}
                    alt={playlist.title}
                    className="w-full aspect-square object-cover rounded-md"
                  />
                  <Button
                    size="icon"
                    className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary hover:bg-primary/90 shadow-lg rounded-full w-12 h-12"
                  >
                    <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                  </Button>
                </div>
                <h3 className="text-white mb-1 truncate">{playlist.title}</h3>
                <p className="text-muted-foreground text-sm truncate">{playlist.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Recently Played */}
        <section>
          <h2 className="text-white mb-6">Escuchado recientemente</h2>
          {/* Desktop View */}
          <div className="hidden md:block bg-card/50 backdrop-blur rounded-lg overflow-hidden">
            <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-6 py-3 border-b border-primary/20 text-muted-foreground text-sm">
              <div className="w-8">#</div>
              <div>TÍTULO</div>
              <div>ÁLBUM</div>
              <div><Clock className="w-4 h-4" /></div>
              <div className="w-8"></div>
            </div>
            {recentlyPlayed.map((track, index) => (
              <div
                key={index}
                className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-6 py-4 hover:bg-primary/10 transition-colors group cursor-pointer items-center"
              >
                <div className="w-8 text-muted-foreground group-hover:text-white">
                  <span className="group-hover:hidden">{index + 1}</span>
                  <Play className="w-4 h-4 hidden group-hover:block fill-white text-white" />
                </div>
                <div>
                  <div className="text-white">{track.title}</div>
                  <div className="text-muted-foreground text-sm">{track.artist}</div>
                </div>
                <div className="text-muted-foreground">{track.album}</div>
                <div className="text-muted-foreground">{track.duration}</div>
                <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 w-8 h-8">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
          
          {/* Mobile View */}
          <div className="md:hidden space-y-2">
            {recentlyPlayed.map((track, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 bg-card/50 rounded-lg active:bg-primary/10 transition-colors"
              >
                <div className="text-muted-foreground text-sm w-6">{index + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-white truncate">{track.title}</div>
                  <div className="text-muted-foreground text-sm truncate">{track.artist}</div>
                </div>
                <div className="text-muted-foreground text-sm">{track.duration}</div>
                <Button variant="ghost" size="icon" className="w-8 h-8">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
