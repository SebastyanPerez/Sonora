import { Search } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function SearchView() {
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

  const topResults = [
    {
      title: 'Luna Eclipse',
      type: 'Artista',
      image: 'https://images.unsplash.com/photo-1612519537078-7c9836b5666c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaW5nZXIlMjBhcnRpc3QlMjBzdHVkaW98ZW58MXx8fHwxNzYyMjkzOTI3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Midnight Dreams',
      type: 'Canción • Luna Eclipse',
      image: 'https://images.unsplash.com/photo-1644855640845-ab57a047320e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGFsYnVtJTIwY292ZXJ8ZW58MXx8fHwxNzYyMjM0MzcwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Nocturnal',
      type: 'Álbum • Luna Eclipse',
      image: 'https://images.unsplash.com/photo-1653383454515-0b42b711ed7c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW55bCUyMHJlY29yZHMlMjBjb2xsZWN0aW9ufGVufDF8fHx8MTc2MjIyNDU3M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      title: 'Electric Dreams',
      type: 'Playlist',
      image: 'https://images.unsplash.com/photo-1669395631160-f72ca189d6e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxndWl0YXIlMjBpbnN0cnVtZW50fGVufDF8fHx8MTc2MjIzMzU4M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  return (
    <div className="px-4 md:px-8 pt-8">
      {/* Search Input */}
      <div className="mb-8 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="¿Qué quieres escuchar?"
            className="pl-10 bg-card border-primary/20 text-white placeholder:text-muted-foreground h-12"
          />
        </div>
      </div>

      {/* Top Results */}
      <section className="mb-12">
        <h2 className="text-white mb-6">Mejores resultados</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {topResults.map((result, index) => (
            <div
              key={index}
              className="group bg-card hover:bg-card/80 transition-all p-4 rounded-lg cursor-pointer"
            >
              <div className="relative mb-4">
                <ImageWithFallback
                  src={result.image}
                  alt={result.title}
                  className={`w-full aspect-square object-cover ${
                    result.type === 'Artista' ? 'rounded-full' : 'rounded-md'
                  }`}
                />
                <Button
                  size="icon"
                  className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary hover:bg-primary/90 shadow-lg rounded-full w-12 h-12"
                >
                  <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                </Button>
              </div>
              <h3 className="text-white mb-1 truncate">{result.title}</h3>
              <p className="text-muted-foreground text-sm truncate">{result.type}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Browse Genres */}
      <section>
        <h2 className="text-white mb-6">Explorar géneros</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {genres.map((genre, index) => (
            <div
              key={index}
              className={`relative h-40 rounded-lg bg-gradient-to-br ${genre.color} overflow-hidden cursor-pointer hover:scale-105 transition-transform`}
            >
              <div className="absolute inset-0 p-4 flex items-start">
                <h3 className="text-white">{genre.name}</h3>
              </div>
              <div className="absolute bottom-0 right-0 transform translate-x-4 translate-y-4 rotate-12 opacity-50">
                <div className="w-24 h-24 bg-black/20 rounded-lg"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
