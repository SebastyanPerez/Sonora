import { Play, Heart, MoreHorizontal, Clock, Download, Share2 } from 'lucide-react';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PlaylistViewProps {
  playlistName: string;
}

export function PlaylistView({ playlistName }: PlaylistViewProps) {
  const playlistData: Record<string, any> = {
    'Mis favoritas': {
      image: 'https://images.unsplash.com/photo-1567779013473-6cbdff716235?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGNvbmNlcnQlMjBwdXJwbGV8ZW58MXx8fHwxNzYyMjkzNzIzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Tus canciones más queridas en un solo lugar',
      totalTracks: 127,
      duration: '8 h 34 min'
    },
    'Electrónica': {
      image: 'https://images.unsplash.com/photo-1661018631645-8e5dbd6d8640?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaiUyMHBhcnR5JTIwbmlnaHR8ZW58MXx8fHwxNzYyMjkzNzIzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Los mejores beats electrónicos',
      totalTracks: 89,
      duration: '6 h 12 min'
    },
    'Chill Vibes': {
      image: 'https://images.unsplash.com/photo-1624703307604-744ec383cbf4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljJTIwbXVzaWN8ZW58MXx8fHwxNzYyMjYyOTkxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Relájate con estos sonidos suaves',
      totalTracks: 54,
      duration: '3 h 45 min'
    },
    'Workout Mix': {
      image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGZlc3RpdmFsfGVufDF8fHx8MTc2MjI2OTM2N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Energía para tus entrenamientos',
      totalTracks: 72,
      duration: '5 h 20 min'
    },
    'Indie Rock': {
      image: 'https://images.unsplash.com/photo-1669459881627-06c2a4948e33?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGFydGlzdCUyMHBlcmZvcm1hbmNlfGVufDF8fHx8MTc2MjIzNDE4OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Lo mejor del rock independiente',
      totalTracks: 63,
      duration: '4 h 28 min'
    }
  };

  const playlist = playlistData[playlistName] || playlistData['Mis favoritas'];

  const tracks = [
    { title: 'Midnight Dreams', artist: 'Luna Eclipse', album: 'Nocturnal', duration: '4:12', addedAt: 'Hace 2 días' },
    { title: 'Electric Soul', artist: 'Nova Sound', album: 'Voltage', duration: '3:45', addedAt: 'Hace 1 semana' },
    { title: 'Cosmic Dance', artist: 'Stellar Beats', album: 'Galaxy', duration: '5:20', addedAt: 'Hace 1 semana' },
    { title: 'Purple Haze', artist: 'Violet Echo', album: 'Colors', duration: '4:03', addedAt: 'Hace 2 semanas' },
    { title: 'Night Rider', artist: 'Shadow Wave', album: 'After Dark', duration: '3:58', addedAt: 'Hace 3 semanas' },
    { title: 'Neon Lights', artist: 'Cyber Pulse', album: 'Digital Dreams', duration: '4:25', addedAt: 'Hace 1 mes' },
    { title: 'Aurora', artist: 'Luna Eclipse', album: 'Nocturnal', duration: '3:52', addedAt: 'Hace 1 mes' },
    { title: 'Starfall', artist: 'Stellar Beats', album: 'Galaxy', duration: '4:40', addedAt: 'Hace 1 mes' }
  ];

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="h-64 md:h-80 bg-gradient-to-b from-primary/60 to-background px-4 md:px-8 flex items-end">
        <div className="flex flex-col md:flex-row items-start md:items-end gap-4 md:gap-6 pb-6 w-full">
          <ImageWithFallback
            src={playlist.image}
            alt={playlistName}
            className="w-40 h-40 md:w-52 md:h-52 rounded-lg shadow-2xl object-cover"
          />
          <div className="flex flex-col gap-2">
            <span className="text-sm text-white">PLAYLIST</span>
            <h1 className="text-white mb-2">{playlistName}</h1>
            <p className="text-muted-foreground mb-2 md:mb-4 text-sm md:text-base">{playlist.description}</p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-white">Tu biblioteca</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">{playlist.totalTracks} canciones</span>
              <span className="text-muted-foreground hidden md:inline">•</span>
              <span className="text-muted-foreground hidden md:inline">{playlist.duration}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="px-4 md:px-8 py-4 md:py-6 flex items-center gap-3 md:gap-6">
        <Button size="icon" className="bg-primary hover:bg-primary/90 text-white w-12 h-12 md:w-14 md:h-14 rounded-full">
          <Play className="w-5 h-5 md:w-6 md:h-6 fill-white ml-0.5" />
        </Button>
        <Button variant="ghost" size="icon" className="w-9 h-9 md:w-10 md:h-10">
          <Heart className="w-5 h-5 md:w-6 md:h-6" />
        </Button>
        <Button variant="ghost" size="icon" className="w-9 h-9 md:w-10 md:h-10 hidden md:flex">
          <Download className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="w-9 h-9 md:w-10 md:h-10 hidden md:flex">
          <Share2 className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="w-9 h-9 md:w-10 md:h-10 ml-auto">
          <MoreHorizontal className="w-5 h-5" />
        </Button>
      </div>

      {/* Track List */}
      <div className="px-4 md:px-8">
        {/* Desktop View */}
        <div className="hidden md:block">
          <div className="grid grid-cols-[auto_1fr_1fr_1fr_auto_auto] gap-4 px-4 py-2 border-b border-primary/20 text-muted-foreground text-sm">
            <div className="w-8">#</div>
            <div>TÍTULO</div>
            <div>ÁLBUM</div>
            <div>FECHA EN QUE SE AGREGÓ</div>
            <div><Clock className="w-4 h-4" /></div>
            <div className="w-8"></div>
          </div>
          {tracks.map((track, index) => (
            <div
              key={index}
              className="grid grid-cols-[auto_1fr_1fr_1fr_auto_auto] gap-4 px-4 py-3 hover:bg-card/50 transition-colors group cursor-pointer rounded items-center"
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
              <div className="text-muted-foreground">{track.addedAt}</div>
              <div className="text-muted-foreground">{track.duration}</div>
              <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 w-8 h-8">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>

        {/* Mobile View */}
        <div className="md:hidden space-y-2">
          {tracks.map((track, index) => (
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
      </div>
    </div>
  );
}
